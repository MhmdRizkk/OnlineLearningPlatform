using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OnlineLearningPlatform.API.Data;

[ApiController]
[Route("api/progress")]
[Authorize] // Allow all authenticated users - instructors get empty data
public class ProgressController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ProgressController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("course/{courseId}")]
    public async Task<IActionResult> GetCourseProgress(int courseId)
    {
        var userIdStr =
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (string.IsNullOrWhiteSpace(userIdStr))
            return Unauthorized();

        int userId = int.Parse(userIdStr);

        // Check if student is enrolled in this course
        bool isEnrolled = await _context.CourseEnrollments
            .AnyAsync(e => e.CourseId == courseId && e.UserId == userId);

        if (!isEnrolled)
            return NotFound(new { message = "Not enrolled in this course" });

        var totalLessons = await _context.Lessons
            .CountAsync(l => l.CourseId == courseId);

        if (totalLessons == 0)
            return Ok(new { courseId, completedLessons = 0, totalLessons = 0, percentage = 0 });

        // Count only actually completed lessons (not just accessed)
        var completedLessons = await _context.LessonCompletions
            .CountAsync(lc =>
                lc.UserId == userId &&
                lc.CompletionDate != DateTime.MinValue &&
                _context.Lessons.Any(l =>
                    l.Id == lc.LessonId && l.CourseId == courseId
                )
            );

        var percentage = (int)Math.Round(
            (completedLessons / (double)totalLessons) * 100
        );

        return Ok(new
        {
            courseId,
            completedLessons,
            totalLessons,
            percentage
        });
    }
    [HttpGet("my")]
    public async Task<IActionResult> My()
    {
        var userIdStr =
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!int.TryParse(userIdStr, out int userId))
            return Unauthorized();

        var courses = await _context.CourseEnrollments
            .Where(e => e.UserId == userId)
            .Select(e => e.Course)
            .ToListAsync();

        var result = new List<object>();

        foreach (var course in courses)
        {
            var totalLessons = await _context.Lessons
                .CountAsync(l => l.CourseId == course.Id);

            // Count only actually completed lessons (not just accessed)
            var completedLessons = await _context.LessonCompletions
                .CountAsync(lc =>
                    lc.UserId == userId &&
                    lc.CompletionDate != DateTime.MinValue &&
                    _context.Lessons.Any(l =>
                        l.Id == lc.LessonId && l.CourseId == course.Id
                    )
                );

            int progressPercent = totalLessons == 0
                ? 0
                : (int)Math.Round((completedLessons / (double)totalLessons) * 100);

            bool quizPassed = await _context.Quizzes
                .Where(q => q.CourseId == course.Id)
                .AllAsync(q =>
                    _context.QuizAttempts.Any(qa =>
                        qa.QuizId == q.Id &&
                        qa.UserId == userId &&
                        qa.Passed
                    )
                );

            var certificate = await _context.Certificates
                .FirstOrDefaultAsync(c =>
                    c.CourseId == course.Id &&
                    c.UserId == userId
                );

            // Get last accessed lesson for this course
            var lastAccessed = await _context.LessonCompletions
                .Where(lc => lc.UserId == userId && lc.LastAccessedAt != null)
                .Join(_context.Lessons,
                    lc => lc.LessonId,
                    l => l.Id,
                    (lc, l) => new { lc, l })
                .Where(x => x.l.CourseId == course.Id)
                .OrderByDescending(x => x.lc.LastAccessedAt)
                .Select(x => new { x.l.Id, x.l.Title })
                .FirstOrDefaultAsync();

            result.Add(new
            {
                courseId = course.Id,
                courseTitle = course.Title,
                completedLessons,
                totalLessons,
                progressPercent,
                quizPassed,
                certificateAvailable = certificate != null,
                certificateId = certificate?.Id,
                lastAccessedLessonId = lastAccessed?.Id,
                lastAccessedLessonTitle = lastAccessed?.Title
            });
        }

        return Ok(result);
    }

}
