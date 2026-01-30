using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OnlineLearningPlatform.API.Data;
using System.Security.Claims;

namespace OnlineLearningPlatform.API.Controllers
{
    [Authorize(Roles = "Instructor,Admin")]
    [ApiController]
    [Route("api/instructor")]
    public class InstructorAnalyticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public InstructorAnalyticsController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        }

        [HttpGet("analytics")]
        public async Task<IActionResult> GetInstructorAnalytics()
        {
            int instructorId = GetUserId();

            // Get all courses created by this instructor
            var instructorCourses = await _context.Courses
                .Where(c => c.CreatedBy == instructorId)
                .Select(c => c.Id)
                .ToListAsync();

            // Total courses
            int totalCourses = instructorCourses.Count;

            // Total unique students enrolled across all instructor's courses
            int totalStudents = await _context.CourseEnrollments
                .Where(e => instructorCourses.Contains(e.CourseId))
                .Select(e => e.UserId)
                .Distinct()
                .CountAsync();

            // Total certificates issued for instructor's courses
            int totalCertificates = await _context.Certificates
                .Where(c => instructorCourses.Contains(c.CourseId))
                .CountAsync();

            // Per-course breakdown
            var courseBreakdown = await _context.Courses
                .Where(c => c.CreatedBy == instructorId)
                .Select(c => new
                {
                    courseId = c.Id,
                    courseTitle = c.Title,
                    lessonsCount = c.Lessons.Count(),
                    studentsEnrolled = _context.CourseEnrollments
                        .Count(e => e.CourseId == c.Id),
                    certificatesIssued = _context.Certificates
                        .Count(cert => cert.CourseId == c.Id),
                    completionRate = c.Lessons.Count() > 0
                        ? Math.Round((double)_context.LessonCompletions
                            .Count(lc => c.Lessons.Select(l => l.Id).Contains(lc.LessonId))
                            / (double)(c.Lessons.Count() * Math.Max(1, _context.CourseEnrollments.Count(e => e.CourseId == c.Id))) * 100, 2)
                        : 0
                })
                .ToListAsync();

            return Ok(new
            {
                totalCourses,
                totalStudents,
                totalCertificates,
                courseBreakdown
            });
        }
    }
}
