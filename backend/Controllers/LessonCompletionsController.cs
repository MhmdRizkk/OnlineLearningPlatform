using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OnlineLearningPlatform.API.Data;
using OnlineLearningPlatform.API.Models;

[ApiController]
[Route("api/lesson-completions")]
[Authorize]
public class LessonCompletionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ICertificateService _certificateService;


    public LessonCompletionsController(ApplicationDbContext context, ICertificateService certificateService)
    {
        _context = context;
        _certificateService = certificateService;
    }

    [HttpGet("my")]
    public async Task<IActionResult> My()
    {
        var userIdStr =
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (string.IsNullOrWhiteSpace(userIdStr))
            return Unauthorized("Missing user id claim");

        var userId = int.Parse(userIdStr);

        // Only return ACTUALLY completed lessons (CompletionDate != DateTime.MinValue)
        // Records with DateTime.MinValue are just "accessed" but not completed
        var completions = await _context.LessonCompletions
            .Where(l => l.UserId == userId && l.CompletionDate != DateTime.MinValue)
            .Select(l => new
            {
                l.Id,
                l.LessonId,
                l.UserId,
                l.CompletionDate,
                l.LastAccessedAt
            })
            .ToListAsync();

        return Ok(completions);
    }
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var lc = await _context.LessonCompletions.FindAsync(id);
        if (lc == null) return NotFound();

        _context.LessonCompletions.Remove(lc);
        await _context.SaveChangesAsync();

        return Ok("Lesson completion removed");
    }
    [HttpPost("{lessonId}")]
    [Authorize(Roles = "Student")]
    public async Task<IActionResult> MarkLessonCompleted(int lessonId)
    {
        var userIdStr =
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (string.IsNullOrWhiteSpace(userIdStr))
            return Unauthorized("Missing user id claim");

        var userId = int.Parse(userIdStr);

        var lesson = await _context.Lessons
            .AsNoTracking()
            .FirstOrDefaultAsync(l => l.Id == lessonId);

        if (lesson == null)
            return NotFound("Lesson not found");

        // Check if a record already exists (could be access-only with DateTime.MinValue)
        var existingCompletion = await _context.LessonCompletions
            .FirstOrDefaultAsync(lc => lc.LessonId == lessonId && lc.UserId == userId);

        if (existingCompletion != null)
        {
            // If already completed, silently succeed (idempotent)
            if (existingCompletion.CompletionDate != DateTime.MinValue)
                return Ok();

            // Otherwise, update the existing access record to mark as completed
            existingCompletion.CompletionDate = DateTime.UtcNow;
            existingCompletion.LastAccessedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }
        else
        {
            // Create new completion record
            var completion = new LessonCompletion
            {
                LessonId = lessonId,
                UserId = userId,
                CompletionDate = DateTime.UtcNow,
                LastAccessedAt = DateTime.UtcNow
            };

            _context.LessonCompletions.Add(completion);
            await _context.SaveChangesAsync();
        }

        // 🔁 Re-check course completion (certificate logic)
        await _certificateService
            .TryGenerateCertificateIfCourseComplete(lesson.CourseId, userId);

        return Ok();
    }
}
