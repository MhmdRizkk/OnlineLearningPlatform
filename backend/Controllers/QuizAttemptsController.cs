using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OnlineLearningPlatform.API.Data;
using OnlineLearningPlatform.API.Models;
using OnlineLearningPlatform.API.DTOs.QuizAttempts;

[ApiController]
[Route("api/quiz-attempts")]
[Authorize]
public class QuizAttemptsController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ICertificateService _certService;

    public QuizAttemptsController(
        ApplicationDbContext context,
        ICertificateService certService)
    {
        _context = context;
        _certService = certService;
    }

    // Student: my attempts
    [HttpGet("my")]
    public async Task<IActionResult> My()
    {
        var userId = int.Parse(
            User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub)
        );

        return Ok(await _context.QuizAttempts
            .Where(q => q.UserId == userId)
            .ToListAsync());
    }

    // Admin: get attempt by id
    [Authorize(Roles = "Admin")]
    [HttpGet("{id}")]
    public async Task<IActionResult> Get(int id)
    {
        var attempt = await _context.QuizAttempts.FindAsync(id);
        return attempt == null ? NotFound() : Ok(attempt);
    }

    // Admin: delete attempt
    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var attempt = await _context.QuizAttempts.FindAsync(id);
        if (attempt == null) return NotFound();

        _context.QuizAttempts.Remove(attempt);
        await _context.SaveChangesAsync();

        return Ok("Quiz attempt deleted");
    }

    // Student: submit quiz attempt (MAIN FLOW)
    [Authorize(Roles = "Student")]
    [HttpPost]
    public async Task<IActionResult> Submit([FromBody] SubmitQuizAttemptDto dto)
    {
        var userIdStr =
            User.FindFirstValue(ClaimTypes.NameIdentifier) ??
            User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!int.TryParse(userIdStr, out int userId))
            return Unauthorized(new { message = "Invalid token" });

        var quiz = await _context.Quizzes
            .Include(q => q.Course)
            .Include(q => q.Lesson)
            .Include(q => q.Questions)
                .ThenInclude(qn => qn.Answers)
            .FirstOrDefaultAsync(q => q.Id == dto.QuizId);

        if (quiz == null)
            return NotFound(new { message = "Quiz not found" });

        // 🔒 Enrollment check
        bool isEnrolled = await _context.CourseEnrollments.AnyAsync(e =>
            e.CourseId == quiz.CourseId &&
            e.UserId == userId
        );

        if (!isEnrolled)
            return StatusCode(403, new { message = "You must enroll before taking quizzes." });

        // 🔒 Lesson completion check (lesson-based quiz)
        if (quiz.LessonId.HasValue)
        {
            bool lessonCompleted = await _context.LessonCompletions.AnyAsync(lc =>
                lc.UserId == userId &&
                lc.LessonId == quiz.LessonId.Value
            );

            if (!lessonCompleted)
                return StatusCode(403, new { message = "Complete the lesson before taking this quiz." });
        }

        // 🔒 Retake check (IDS 3.6 requirement)
        if (!quiz.AllowRetake)
        {
            var previousAttempt = await _context.QuizAttempts
                .FirstOrDefaultAsync(qa => qa.QuizId == dto.QuizId && qa.UserId == userId);

            if (previousAttempt != null)
                return BadRequest(new { message = "Retakes are not allowed for this quiz. You have already attempted it." });
        }

        var questions = quiz.Questions
            .OrderBy(q => q.DisplayOrder)
            .ToList();

        if (questions.Count == 0)
            return BadRequest(new { message = "Quiz has no questions" });

        var attempt = new QuizAttempt
        {
            QuizId = quiz.Id,
            UserId = userId,
            AttemptDate = DateTime.UtcNow,
            StudentAnswers = new List<StudentAnswer>()
        };

        int correct = 0;

        foreach (var q in questions)
        {
            var incoming = dto.Answers.FirstOrDefault(a => a.QuestionId == q.Id);

            int? chosenAnswerId = incoming?.AnswerId;
            string studentText = incoming?.StudentTextAnswer ?? string.Empty;

            bool isCorrect = false;

            if (chosenAnswerId.HasValue)
            {
                isCorrect = q.Answers.Any(a =>
                    a.Id == chosenAnswerId.Value && a.IsCorrect);
            }
            else if (!string.IsNullOrWhiteSpace(studentText))
            {
                isCorrect = q.Answers.Any(a =>
                    a.IsCorrect &&
                    string.Equals(
                        a.AnswerText.Trim(),
                        studentText.Trim(),
                        StringComparison.OrdinalIgnoreCase));
            }

            if (isCorrect) correct++;

            attempt.StudentAnswers.Add(new StudentAnswer
            {
                QuestionId = q.Id,
                AnswerId = chosenAnswerId,
                StudentTextAnswer = studentText,
                IsCorrect = isCorrect,
                AnsweredAt = DateTime.UtcNow
            });
        }

        attempt.Score = (int)Math.Round(correct * 100.0 / questions.Count);
        attempt.Passed = attempt.Score >= quiz.PassingScore;

        _context.QuizAttempts.Add(attempt);
        await _context.SaveChangesAsync();

        // 🔁 Certificate eligibility check
        await _certService
            .TryGenerateCertificateIfCourseComplete(quiz.CourseId, userId);

        return Ok(new
        {
            attemptId = attempt.Id,
            score = attempt.Score,
            passingScore = quiz.PassingScore,
            passed = attempt.Passed
        });
    }
    [Authorize(Roles = "Student")]
    [HttpGet("{id}/details")]
    public async Task<IActionResult> GetAttemptDetails(int id)
    {
        var userIdStr =
            User.FindFirstValue(ClaimTypes.NameIdentifier) ??
            User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        if (!int.TryParse(userIdStr, out int userId))
            return Unauthorized();

        var attempt = await _context.QuizAttempts
            .Include(a => a.Quiz)
            .Include(a => a.StudentAnswers)
                .ThenInclude(sa => sa.Question)
                    .ThenInclude(q => q.Answers)
            .FirstOrDefaultAsync(a => a.Id == id && a.UserId == userId);

        if (attempt == null)
            return NotFound();

        bool showCorrectAnswers = attempt.Quiz.ShowCorrectAnswers;

        return Ok(new
        {
            attempt.Id,
            attempt.Score,
            attempt.Passed,
            attempt.AttemptDate,
            ShowCorrectAnswers = showCorrectAnswers,
            PassingScore = attempt.Quiz.PassingScore,
            Questions = attempt.StudentAnswers.Select(sa => new
            {
                sa.QuestionId,
                sa.Question.QuestionText,
                CorrectAnswers = showCorrectAnswers
                    ? sa.Question.Answers.Where(a => a.IsCorrect).Select(a => a.AnswerText)
                    : null,
                StudentAnswer = sa.AnswerId != null
                    ? sa.Question.Answers.FirstOrDefault(a => a.Id == sa.AnswerId)?.AnswerText ?? "Answer not found"
                    : sa.StudentTextAnswer,
                sa.IsCorrect
            })
        });
    }

}
