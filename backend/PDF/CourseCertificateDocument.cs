using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;

public class CourseCertificateDocument : IDocument
{
    private readonly string _studentName;
    private readonly string _courseTitle;
    private readonly string _instructorName;
    private readonly string _date;
    private readonly string _verificationCode;

    // Professional color scheme
    private static readonly string PrimaryColor = "#1a365d";    // Dark blue
    private static readonly string AccentColor = "#c9a227";     // Gold
    private static readonly string TextColor = "#2d3748";       // Dark gray

    public CourseCertificateDocument(
        string studentName,
        string courseTitle,
        string instructorName,
        DateTime generatedAt,
        string verificationCode)
    {
        _studentName = studentName ?? "Student";
        _courseTitle = courseTitle ?? "Course";
        _instructorName = instructorName ?? "Instructor";
        _date = generatedAt.ToString("MMMM dd, yyyy");
        _verificationCode = verificationCode ?? "N/A";
    }

    public DocumentMetadata GetMetadata() => new DocumentMetadata
    {
        Title = $"Certificate - {_courseTitle}",
        Author = "Online Learning Platform",
        Subject = "Course Completion Certificate"
    };

    public void Compose(IDocumentContainer container)
    {
        container.Page(page =>
        {
            page.Size(PageSizes.A4.Landscape());
            page.Margin(30);
            page.DefaultTextStyle(x => x.FontColor(Color.FromHex(TextColor)));

            page.Content().Border(3).BorderColor(Color.FromHex(AccentColor)).Padding(20)
                .Border(1).BorderColor(Color.FromHex(PrimaryColor)).Padding(30)
                .Column(col =>
                {
                    col.Spacing(15);

                    // Platform header
                    col.Item().AlignCenter().Text("ONLINE LEARNING PLATFORM")
                        .FontSize(14)
                        .FontColor(Color.FromHex(PrimaryColor))
                        .Bold()
                        .LetterSpacing(0.15f);

                    // Decorative line
                    col.Item().PaddingVertical(5).LineHorizontal(2)
                        .LineColor(Color.FromHex(AccentColor));

                    // Main title
                    col.Item().AlignCenter().Text("CERTIFICATE OF COMPLETION")
                        .FontSize(36)
                        .Bold()
                        .FontColor(Color.FromHex(PrimaryColor))
                        .LetterSpacing(0.1f);

                    // Subtitle
                    col.Item().AlignCenter().Text("This is to certify that")
                        .FontSize(14)
                        .Italic()
                        .FontColor(Color.FromHex(TextColor));

                    // Student name with underline effect
                    col.Item().PaddingTop(10).AlignCenter().Text(_studentName)
                        .FontSize(32)
                        .Bold()
                        .FontColor(Color.FromHex(PrimaryColor));

                    // Completion statement
                    col.Item().AlignCenter().Text("has successfully completed the course")
                        .FontSize(14)
                        .FontColor(Color.FromHex(TextColor));

                    // Course title
                    col.Item().PaddingTop(5).AlignCenter().Text($"\"{_courseTitle}\"")
                        .FontSize(24)
                        .Bold()
                        .Italic()
                        .FontColor(Color.FromHex(AccentColor));

                    // Achievement statement
                    col.Item().PaddingTop(10).AlignCenter()
                        .Text("demonstrating dedication, commitment, and mastery of the course material.")
                        .FontSize(12)
                        .FontColor(Color.FromHex(TextColor));

                    // Spacer
                    col.Item().PaddingVertical(20);

                    // Signature section
                    col.Item().Row(row =>
                    {
                        row.RelativeItem().Column(left =>
                        {
                            left.Item().AlignCenter().PaddingBottom(5)
                                .LineHorizontal(1).LineColor(Color.FromHex(TextColor));
                            left.Item().AlignCenter().Text(_instructorName)
                                .FontSize(14)
                                .Bold();
                            left.Item().AlignCenter().Text("Course Instructor")
                                .FontSize(10)
                                .FontColor(Colors.Grey.Medium);
                        });

                        row.ConstantItem(100); // Spacer

                        row.RelativeItem().Column(right =>
                        {
                            right.Item().AlignCenter().PaddingBottom(5)
                                .LineHorizontal(1).LineColor(Color.FromHex(TextColor));
                            right.Item().AlignCenter().Text(_date)
                                .FontSize(14)
                                .Bold();
                            right.Item().AlignCenter().Text("Date of Completion")
                                .FontSize(10)
                                .FontColor(Colors.Grey.Medium);
                        });
                    });
                    col.Item().PaddingTop(30).AlignCenter()
                        .Text(text =>
                        {
                            text.Span("Verification Code: ").FontSize(10).FontColor(Colors.Grey.Medium);
                            text.Span(_verificationCode).FontSize(10).Bold().FontColor(Color.FromHex(PrimaryColor));
                        });

                    col.Item().AlignCenter()
                        .Text("Verify at: https://learningplatform.com/verify")
                        .FontSize(9)
                        .FontColor(Colors.Grey.Medium);
                });
        });
    }
}
