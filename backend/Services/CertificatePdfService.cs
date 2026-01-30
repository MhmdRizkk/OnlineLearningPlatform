using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

namespace OnlineLearningPlatform.API.Services
{
    public class CertificatePdfService
    {
        public string GenerateCertificate(
            string studentName,
            string courseTitle,
            DateTime generatedAt,
            string instructorName = "Online Learning Platform",
            string verificationCode = null)
        {
            var folderPath = Path.Combine("wwwroot", "certificates");
            Directory.CreateDirectory(folderPath);

            var fileName = $"{Guid.NewGuid()}.pdf";
            var fullPath = Path.Combine(folderPath, fileName);

            // Use the professional certificate document
            var doc = new CourseCertificateDocument(
                studentName,
                courseTitle,
                instructorName,
                generatedAt,
                verificationCode ?? Guid.NewGuid().ToString("N")[..10].ToUpper()
            );

            doc.GeneratePdf(fullPath);

            // Return path relative to wwwroot for serving
            return Path.Combine("wwwroot", "certificates", fileName);
        }
    }
}
