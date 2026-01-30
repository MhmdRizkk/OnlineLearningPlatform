using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OnlineLearningPlatform.API.Data;
using OnlineLearningPlatform.API.Models;
using OnlineLearningPlatform.API.Services;


[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CertificatesController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly CertificatePdfService _pdf;

    public CertificatesController(ApplicationDbContext context, CertificatePdfService pdf)
    {
        _context = context;
        _pdf = pdf;
    }

    // Admin: get all
    [Authorize(Roles = "Admin")]
    [HttpGet]
    public async Task<IActionResult> GetAll()
        => Ok(await _context.Certificates.ToListAsync());

    // Admin: get by id
    [Authorize(Roles = "Admin")]
    [HttpGet("{id}")]
    public async Task<IActionResult> Get(int id)
    {
        var cert = await _context.Certificates.FindAsync(id);
        return cert == null ? NotFound() : Ok(cert);
    }

    // Student: get my certificates
    [HttpGet("my")]
    public async Task<IActionResult> GetMy()
    {
        var userId = int.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub)
        );

        return Ok(await _context.Certificates
            .Where(c => c.UserId == userId)
            .Include(c => c.Course)
            .Select(c => new
            {
                c.Id,
                c.CourseId,
                CourseTitle = c.Course.Title,
                c.GeneratedAt,
                c.VerificationCode,
                c.FilePath
            })
            .ToListAsync());
    }

    // Admin: delete
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var cert = await _context.Certificates.FindAsync(id);
        if (cert == null) return NotFound();

        _context.Certificates.Remove(cert);
        await _context.SaveChangesAsync();

        return Ok("Certificate deleted");
    }
    [Authorize(Roles = "Student")]
    [HttpPost("generate/course/{courseId}")]
    public async Task<IActionResult> GenerateForCourse(int courseId)
    {
        var userId = int.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub)
        );

        // Prevent duplicates
        var existing = await _context.Certificates
            .FirstOrDefaultAsync(c => c.CourseId == courseId && c.UserId == userId);

        if (existing != null)
            return Ok(existing);

        var course = await _context.Courses.FindAsync(courseId);
        if (course == null) return NotFound("Course not found");

        var user = await _context.Users.FindAsync(userId);
        if (user == null) return Unauthorized("User not found");

        // ✅ Optional “mentor-style” validation: require full completion
        var totalLessons = await _context.Lessons.CountAsync(l => l.CourseId == courseId);
        if (totalLessons == 0) return BadRequest("Course has no lessons");

        // Count only actually completed lessons (not just accessed)
        var completedLessons = await _context.LessonCompletions
            .CountAsync(lc => lc.UserId == userId &&
                lc.CompletionDate != DateTime.MinValue &&
                _context.Lessons.Where(l => l.CourseId == courseId)
                .Select(l => l.Id).Contains(lc.LessonId));

        if (completedLessons < totalLessons)
            return BadRequest("Course not completed yet");

        // Get instructor name
        var instructor = await _context.Users.FindAsync(course.CreatedBy);
        var instructorName = instructor?.FullName ?? "Online Learning Platform";

        // Generate verification code
        var verificationCode = Guid.NewGuid().ToString("N")[..10].ToUpper();

        // Generate PDF file with professional design
        var relativePath = _pdf.GenerateCertificate(
            user.FullName,
            course.Title,
            DateTime.UtcNow,
            instructorName,
            verificationCode
        );

        var cert = new Certificate
        {
            CourseId = courseId,
            UserId = userId,
            FilePath = relativePath,
            VerificationCode = verificationCode,
            GeneratedAt = DateTime.UtcNow
        };


        _context.Certificates.Add(cert);
        await _context.SaveChangesAsync();

        return Ok(new
        {
            cert.Id,
            cert.CourseId,
            cert.GeneratedAt,
            downloadUrl = "/" + cert.FilePath,
            cert.VerificationCode
        });
    }
    [Authorize]
    [HttpGet("{id}/download")]
    public async Task<IActionResult> Download(int id)
    {
        var userIdStr =
            User.FindFirstValue(ClaimTypes.NameIdentifier) ??
            User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!int.TryParse(userIdStr, out int userId))
            return Unauthorized();

        var cert = await _context.Certificates
            .Include(c => c.Course)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (cert == null)
            return NotFound("Certificate not found");

        // 🔒 Ownership check
        if (cert.UserId != userId)
            return StatusCode(403, new { message = "You are not allowed to download this certificate." });

        // 🔒 Enrollment check (defensive)
        bool isEnrolled = await _context.CourseEnrollments.AnyAsync(e =>
            e.CourseId == cert.CourseId &&
            e.UserId == userId
        );

        if (!isEnrolled)
            return StatusCode(403, new { message = "You are not enrolled in this course." });

        // 🔒 Completion validation (defensive)
        // Check for actual completions (CompletionDate != DateTime.MinValue)
        bool allLessonsCompleted = await _context.Lessons
            .Where(l => l.CourseId == cert.CourseId)
            .AllAsync(l =>
                _context.LessonCompletions.Any(lc =>
                    lc.LessonId == l.Id &&
                    lc.UserId == userId &&
                    lc.CompletionDate != DateTime.MinValue
                )
            );

        if (!allLessonsCompleted)
            return StatusCode(403, new { message = "Course not fully completed." });

        // 🔒 Quiz pass validation
        bool allQuizzesPassed = await _context.Quizzes
            .Where(q => q.CourseId == cert.CourseId)
            .AllAsync(q =>
                _context.QuizAttempts.Any(qa =>
                    qa.QuizId == q.Id &&
                    qa.UserId == userId &&
                    qa.Passed
                )
            );

        if (!allQuizzesPassed)
            return StatusCode(403, new { message = "Required quizzes not passed." });

        // Ensure absolute path for PhysicalFile
        string absolutePath = cert.FilePath ?? "";
        if (!string.IsNullOrEmpty(absolutePath) && !Path.IsPathRooted(absolutePath))
        {
            absolutePath = Path.Combine(Directory.GetCurrentDirectory(), cert.FilePath);
        }

        // If file doesn't exist, regenerate it
        if (string.IsNullOrEmpty(cert.FilePath) || !System.IO.File.Exists(absolutePath))
        {
            // Get user and instructor info for regeneration
            var user = await _context.Users.FindAsync(userId);
            var instructor = await _context.Users.FindAsync(cert.Course.CreatedBy);
            var instructorName = instructor?.FullName ?? "Online Learning Platform";

            // Generate verification code if missing
            if (string.IsNullOrEmpty(cert.VerificationCode))
            {
                cert.VerificationCode = Guid.NewGuid().ToString("N")[..10].ToUpper();
            }

            // Regenerate the PDF
            var newPath = _pdf.GenerateCertificate(
                user?.FullName ?? "Student",
                cert.Course.Title,
                cert.GeneratedAt,
                instructorName,
                cert.VerificationCode
            );

            // Update certificate record with new path
            cert.FilePath = newPath;
            await _context.SaveChangesAsync();

            // Update absolutePath
            absolutePath = Path.Combine(Directory.GetCurrentDirectory(), newPath);
        }

        if (!System.IO.File.Exists(absolutePath))
            return NotFound("Failed to generate certificate file");

        return PhysicalFile(
            absolutePath,
            "application/pdf",
            $"Certificate_{cert.Course.Title}.pdf"
        );
    }

    [AllowAnonymous]
    [HttpGet("verify/{code}")]
    public async Task<IActionResult> VerifyCertificate(string code)
    {
        var cert = await _context.Certificates
            .Include(c => c.Course)
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.VerificationCode == code);

        if (cert == null)
            return NotFound(new { message = "Certificate not found or invalid verification code" });

        return Ok(new
        {
            valid = true,
            studentName = cert.User.FullName,
            courseTitle = cert.Course.Title,
            issuedDate = cert.GeneratedAt,
            verificationCode = cert.VerificationCode
        });
    }

}
