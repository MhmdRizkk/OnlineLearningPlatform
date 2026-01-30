using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OnlineLearningPlatform.API.Data;
using OnlineLearningPlatform.API.DTOs;
using OnlineLearningPlatform.API.Models;
using System.IdentityModel.Tokens.Jwt;

namespace OnlineLearningPlatform.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CoursesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CoursesController(ApplicationDbContext context)
        {
            _context = context;
        }
        [Authorize(Roles = "Instructor,Admin")]
        [HttpPost]
        public async Task<IActionResult> CreateCourse(CourseCreateDto dto)
        {
            var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)
             ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub));


            var course = new Course
            {
                Title = dto.Title,
                ShortDescription = dto.ShortDescription,
                LongDescription = dto.LongDescription,
                Category = dto.Category,
                Difficulty = dto.Difficulty,
                Thumbnail = dto.Thumbnail,
                IsPublished = dto.IsPublished,
                EstimatedDuration = dto.EstimatedDuration,
                CreatedAt = DateTime.UtcNow,
                CreatedBy = userId
            };

            _context.Courses.Add(course);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Course created successfully",
                courseId = course.Id
            });
        }
        [AllowAnonymous]
        [HttpGet]
        public async Task<IActionResult> GetAllPublishedCourses(
            [FromQuery] string? search,
            [FromQuery] string? category,
            [FromQuery] string? difficulty,
            [FromQuery] string? sortBy)
        {
            var query = _context.Courses.Where(c => c.IsPublished);

            // Search filter (IDS 3.9)
            if (!string.IsNullOrWhiteSpace(search))
            {
                string searchLower = search.ToLower();
                query = query.Where(c =>
                    c.Title.ToLower().Contains(searchLower) ||
                    c.ShortDescription.ToLower().Contains(searchLower) ||
                    c.Category.ToLower().Contains(searchLower));
            }

            // Category filter (IDS 3.9)
            if (!string.IsNullOrWhiteSpace(category))
            {
                query = query.Where(c => c.Category == category);
            }

            // Difficulty filter (IDS 3.9)
            if (!string.IsNullOrWhiteSpace(difficulty))
            {
                query = query.Where(c => c.Difficulty == difficulty);
            }

            // Sorting (IDS 3.9)
            query = sortBy?.ToLower() switch
            {
                "newest" => query.OrderByDescending(c => c.CreatedAt),
                "oldest" => query.OrderBy(c => c.CreatedAt),
                "title" => query.OrderBy(c => c.Title),
                _ => query.OrderByDescending(c => c.CreatedAt) // default: newest first
            };

            var courses = await query
                .Select(c => new CourseResponseDto
                {
                    Id = c.Id,
                    Title = c.Title,
                    ShortDescription = c.ShortDescription,
                    Category = c.Category,
                    Difficulty = c.Difficulty,
                    Thumbnail = c.Thumbnail,
                    IsPublished = c.IsPublished,
                    CreatedBy = c.CreatedBy,
                    CreatedAt = c.CreatedAt,
                    EstimatedDuration = c.EstimatedDuration
                })
                .ToListAsync();

            return Ok(courses);
        }

        [HttpGet("my")]
        [Authorize(Roles = "Instructor,Admin")]
        public async Task<IActionResult> GetMyCourses()
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized(new { message = "Invalid token" });

            var courses = await _context.Courses
                .Where(c => c.CreatedBy == userId)
                .Select(c => new CourseResponseDto
                {
                    Id = c.Id,
                    Title = c.Title,
                    ShortDescription = c.ShortDescription,
                    Category = c.Category,
                    Difficulty = c.Difficulty,
                    Thumbnail = c.Thumbnail,
                    IsPublished = c.IsPublished,
                    CreatedBy = c.CreatedBy,
                    CreatedAt = c.CreatedAt,
                    LongDescription = c.LongDescription,
                    EstimatedDuration = c.EstimatedDuration
                })
                .ToListAsync();

            return Ok(courses);
        }

        [Authorize(Roles = "Student")]
        [HttpPost("{id}/enroll")]
        public async Task<IActionResult> Enroll(int id)
        {

            if (!TryGetUserId(out int userId))
                return Unauthorized(new { message = "Invalid token" });
            bool courseExists = await _context.Courses
    .AnyAsync(c => c.Id == id && c.IsPublished);

            if (!courseExists)
                return NotFound(new { message = "Course not found" });


            bool alreadyEnrolled = await _context.CourseEnrollments
                .AnyAsync(e => e.CourseId == id && e.UserId == userId);

            if (alreadyEnrolled)
                return Ok();
            _context.CourseEnrollments.Add(new CourseEnrollments
            {
                CourseId = id,
                UserId = userId,
                EnrolledAt = DateTime.UtcNow
            });

            await _context.SaveChangesAsync();
            return Ok(new { message = "Enrolled successfully" });
            
        }
        [AllowAnonymous]
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetCourseById(int id)
        {
            var course = await _context.Courses
                .Where(c => c.Id == id && c.IsPublished)
                .Select(c => new CourseResponseDto
                {
                    Id = c.Id,
                    Title = c.Title,
                    ShortDescription = c.ShortDescription,
                    Category = c.Category,
                    Difficulty = c.Difficulty,
                    Thumbnail = c.Thumbnail,
                    IsPublished = c.IsPublished,
                    CreatedBy = c.CreatedBy,
                    CreatedAt = c.CreatedAt,
                    LongDescription = c.LongDescription,
                    EstimatedDuration = c.EstimatedDuration
                })
                .FirstOrDefaultAsync();

            if (course == null)
                return NotFound(new { message = "Course not found" });

            return Ok(course);
        }
        [HttpPut("{id:int}")]
        [Authorize(Roles = "Instructor,Admin")]
        public async Task<IActionResult> UpdateCourse(int id, CourseUpdateDto dto)
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized(new { message = "Invalid token" });

            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == id);
            if (course == null)
                return NotFound(new { message = "Course not found" });

            if (course.CreatedBy != userId)
                return Forbid();

            course.Title = dto.Title;
            course.ShortDescription = dto.ShortDescription;
            course.LongDescription = dto.LongDescription;
            course.Category = dto.Category;
            course.Difficulty = dto.Difficulty;
            course.Thumbnail = dto.Thumbnail;
            course.IsPublished = dto.IsPublished;
            course.EstimatedDuration = dto.EstimatedDuration;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Course updated successfully" });
        }
        [HttpDelete("{id:int}")]
        [Authorize(Roles = "Instructor,Admin")]
        public async Task<IActionResult> DeleteCourse(int id)
        {
            if (!TryGetUserId(out int userId))
                return Unauthorized(new { message = "Invalid token" });

            var course = await _context.Courses.FirstOrDefaultAsync(c => c.Id == id);
            if (course == null)
                return NotFound(new { message = "Course not found" });

            if (course.CreatedBy != userId)
                return StatusCode(403, new { message = "You are not authorized to delete this course." });

            try
            {
                // Pure cascade delete - database handles all related entities
                _context.Courses.Remove(course);
                await _context.SaveChangesAsync();
                return Ok(new { message = "Course deleted successfully" });
            }
            catch (DbUpdateConcurrencyException)
            {
                // Course was already deleted by another request
                if (!await _context.Courses.AnyAsync(c => c.Id == id))
                    return Ok(new { message = "Course deleted successfully" });

                throw; // Re-throw if course still exists (unexpected state)
            }
        }


        private bool TryGetUserId(out int userId)
        {
            userId = 0;

            var idValue =
                User.FindFirstValue(ClaimTypes.NameIdentifier) ??
                User.FindFirstValue(JwtRegisteredClaimNames.Sub);

            return int.TryParse(idValue, out userId);
        }
    }
}
    
