using System.IO;
using Microsoft.EntityFrameworkCore;
using OnlineLearningPlatform.API.Data;
using OnlineLearningPlatform.API.Models;
using QuestPDF.Fluent;

public interface ICertificateService
{
    Task TryGenerateCertificateIfCourseComplete(int courseId, int userId);
}

public class CertificateService : ICertificateService
{
    private readonly ApplicationDbContext _db;

    public CertificateService(ApplicationDbContext db)
    {
        _db = db;
    }

    public async Task TryGenerateCertificateIfCourseComplete(int courseId, int userId)
    {
        // 1. Total lessons
        var totalLessons = await _db.Lessons
            .CountAsync(l => l.CourseId == courseId);

        // 2. Completed lessons (only count actually completed, not just accessed)
        var completedLessons = await _db.LessonCompletions
            .Where(lc => lc.UserId == userId && lc.CompletionDate != DateTime.MinValue)
            .Join(
                _db.Lessons,
                lc => lc.LessonId,
                l => l.Id,
                (lc, l) => l
            )
            .CountAsync(l => l.CourseId == courseId);

        // 3. Required quizzes
        var requiredQuizIds = await _db.Quizzes
            .Where(q => q.CourseId == courseId)
            .Select(q => q.Id)
            .ToListAsync();

        // 4. Passed quizzes
        var passedQuizCount = await _db.QuizAttempts
            .Where(a =>
                a.UserId == userId &&
                a.Passed &&
                requiredQuizIds.Contains(a.QuizId)
            )
            .Select(a => a.QuizId)
            .Distinct()
            .CountAsync();

        // 5. Completion condition
        if (completedLessons < totalLessons ||
            passedQuizCount < requiredQuizIds.Count)
            return;

        // 6. Avoid duplicates
        var exists = await _db.Certificates
            .AnyAsync(c => c.CourseId == courseId && c.UserId == userId);

        if (exists) return;

        // 7. Create certificate with verification code
        var verificationCode = Guid.NewGuid().ToString("N")[..10].ToUpper();

        var cert = new Certificate
        {
            CourseId = courseId,
            UserId = userId,
            GeneratedAt = DateTime.UtcNow,
            VerificationCode = verificationCode
        };

        _db.Certificates.Add(cert);
        await _db.SaveChangesAsync();

        // 📄 Generate PDF
        var pdfBytes = GenerateCertificatePdfBytes(
            userId,
            courseId,
            verificationCode
        );

        // 💾 Save to disk
        var path = SavePdfToDisk(cert.Id, pdfBytes);

        // 🔗 Update certificate record
        cert.FilePath = path;
        await _db.SaveChangesAsync();

    }

    private byte[] GenerateCertificatePdfBytes(
        int userId,
        int courseId,
        string verificationCode)
    {
        var user = _db.Users.Find(userId);
        var course = _db.Courses.Find(courseId);

        if (user == null || course == null)
            throw new Exception("User or course not found");

        // Get instructor name from the course creator
        var instructor = _db.Users.Find(course.CreatedBy);
        var instructorName = instructor?.FullName ?? "Unknown Instructor";

        var doc = new CourseCertificateDocument(
            user.FullName,
            course.Title,
            instructorName,
            DateTime.UtcNow,
            verificationCode
        );

        return doc.GeneratePdf();
    }


    private string SavePdfToDisk(int certificateId, byte[] bytes)
    {
        // Use wwwroot/certificates for consistency with CertificatePdfService
        var folder = Path.Combine("wwwroot", "certificates");
        Directory.CreateDirectory(folder);

        var fileName = $"cert_{certificateId}.pdf";
        var fullPath = Path.Combine(folder, fileName);
        File.WriteAllBytes(fullPath, bytes);

        // Return relative path for storage
        return Path.Combine("wwwroot", "certificates", fileName);
    }
}

