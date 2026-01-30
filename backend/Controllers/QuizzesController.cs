using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using OnlineLearningPlatform.API.Data;
using OnlineLearningPlatform.API.DTOs.Quizzes;
using OnlineLearningPlatform.API.Models;
using System.Security.Claims;

namespace OnlineLearningPlatform.API.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class QuizzesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public QuizzesController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int GetUserId()
        {
            return int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        }
        [HttpPost]
        [Authorize(Roles = "Instructor,Admin")]
        public async Task<IActionResult> CreateQuiz(QuizCreateDto dto)
        {
            int instructorId = GetUserId();

            var course = await _context.Courses
                .FirstOrDefaultAsync(c => c.Id == dto.CourseId && c.CreatedBy == instructorId);

            if (course == null)
                return Forbid();

            var lessonExists = await _context.Lessons
                .AnyAsync(l => l.Id == dto.LessonId && l.CourseId == dto.CourseId);

            if (!lessonExists)
                return BadRequest(new { message = "Lesson does not belong to this course" });
            var lessonCount = await _context.Lessons.CountAsync(l => l.CourseId == dto.CourseId);
            if (lessonCount < 3)
                return BadRequest(new { message = "You need at least 3 lessons before creating a quiz." });

            var quiz = new Quiz
            {
                CourseId = dto.CourseId,
                LessonId = dto.LessonId,
                Title = dto.Title,
                PassingScore = dto.PassingScore,
                TimeLimit = dto.TimeLimit,
                ShuffleQuestions = dto.ShuffleQuestions,
                AllowRetake = dto.AllowRetake,
                ShowCorrectAnswers = dto.ShowCorrectAnswers
            };

            _context.Quizzes.Add(quiz);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Quiz created successfully",
                quizId = quiz.Id
            });
        }
        [Authorize(Roles = "Student,Instructor,Admin")]
        [HttpGet("course/{courseId}")]
        public async Task<IActionResult> GetQuizzesByCourse(int courseId)
        {
            var quizzes = await _context.Quizzes
                .Where(q => q.CourseId == courseId)
                .Select(q => new
                {
                    q.Id,
                    q.Title,
                    q.PassingScore,
                    q.TimeLimit,
                    q.AllowRetake,
                    q.ShowCorrectAnswers
                })
                .ToListAsync();

            return Ok(quizzes);
        }
        [Authorize(Roles = "Student,Instructor,Admin")]
        [HttpGet("{id}")]
        public async Task<IActionResult> GetQuizById(int id)
        {
            int userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

            var quiz = await _context.Quizzes
                .Include(q => q.Course)
                .Include(q => q.Lesson)
                .Include(q => q.Questions)
                    .ThenInclude(q => q.Answers)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null)
                return NotFound();

            // ✅ Instructor/Admin bypass
            bool isPrivileged = User.IsInRole("Instructor") || User.IsInRole("Admin");

            if (!isPrivileged)
            {
                // 🔒 Student must be enrolled
                bool isEnrolled = await _context.CourseEnrollments.AnyAsync(e =>
                    e.CourseId == quiz.CourseId &&
                    e.UserId == userId
                );

                if (!isEnrolled)
                    return StatusCode(403, new { message = "You must enroll in this course to access quizzes." });

                // 🔒 If quiz is lesson-based → lesson must be completed
                if (quiz.LessonId != null)
                {
                    bool lessonCompleted = await _context.LessonCompletions.AnyAsync(lc =>
                        lc.UserId == userId &&
                        lc.LessonId == quiz.LessonId
                    );

                    if (!lessonCompleted)
                        return StatusCode(403, new { message = "Complete the lesson before taking this quiz." });
                }
            }

            // Prepare questions list (shuffle if enabled)
            var questions = quiz.Questions?.ToList() ?? new List<Question>();
            if (quiz.ShuffleQuestions && questions.Count > 0)
            {
                var random = new Random();
                questions = questions.OrderBy(q => random.Next()).ToList();
            }

            // Return quiz with questions (hide IsCorrect for students)
            return Ok(new
            {
                quiz.Id,
                quiz.Title,
                quiz.PassingScore,
                quiz.TimeLimit,
                quiz.ShuffleQuestions,
                quiz.AllowRetake,
                quiz.ShowCorrectAnswers,
                quiz.CourseId,
                quiz.LessonId,
                Questions = questions.Select(q => new
                {
                    q.Id,
                    q.QuestionText,
                    q.QuestionType,
                    Answers = q.Answers?.Select(a => new
                    {
                        a.Id,
                        a.AnswerText,
                        // Only show IsCorrect to instructors/admins
                        IsCorrect = isPrivileged ? a.IsCorrect : (bool?)null
                    })
                })
            });
        }
        [HttpPut("{id}")]
        [Authorize(Roles = "Instructor,Admin")]
        public async Task<IActionResult> UpdateQuiz(int id, QuizUpdateDto dto)
        {
            int instructorId = GetUserId();

            var quiz = await _context.Quizzes
                .Include(q => q.Course)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null)
                return NotFound();

            if (quiz.Course.CreatedBy != instructorId)
                return Forbid();

            quiz.Title = dto.Title;
            quiz.PassingScore = dto.PassingScore;
            quiz.TimeLimit = dto.TimeLimit;
            quiz.ShuffleQuestions = dto.ShuffleQuestions;
            quiz.AllowRetake = dto.AllowRetake;
            quiz.ShowCorrectAnswers = dto.ShowCorrectAnswers;

            await _context.SaveChangesAsync();
            return Ok(new { message = "Quiz updated successfully" });
        }
        [HttpDelete("{id}")]
        [Authorize(Roles = "Instructor,Admin")]
        public async Task<IActionResult> DeleteQuiz(int id)
        {
            int instructorId = GetUserId();

            var quiz = await _context.Quizzes
                .Include(q => q.Course)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quiz == null)
                return NotFound();

            if (quiz.Course.CreatedBy != instructorId)
                return Forbid();

            _context.Quizzes.Remove(quiz);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Quiz deleted successfully" });
        }

        [HttpGet("upcoming")]
        [Authorize] // Allow all authenticated users - instructors get empty array
        public async Task<IActionResult> GetUpcomingQuizzes()
        {
            int userId = GetUserId();

            // Instructors/Admins don't enroll in courses, return empty array
            if (User.IsInRole("Instructor") || User.IsInRole("Admin"))
            {
                return Ok(new List<object>());
            }

            // Get all courses student is enrolled in
            var enrolledCourseIds = await _context.CourseEnrollments
                .Where(e => e.UserId == userId)
                .Select(e => e.CourseId)
                .ToListAsync();

            // Get quizzes from enrolled courses that student hasn't attempted yet
            var upcomingQuizzes = await _context.Quizzes
                .Where(q => enrolledCourseIds.Contains(q.CourseId))
                .Where(q => !_context.QuizAttempts.Any(qa => qa.QuizId == q.Id && qa.UserId == userId))
                .Include(q => q.Course)
                .OrderBy(q => q.Course.Title)
                .Select(q => new
                {
                    q.Id,
                    q.Title,
                    q.PassingScore,
                    q.TimeLimit,
                    q.CourseId,
                    CourseTitle = q.Course.Title
                })
                .Take(5) // Limit to 5 upcoming quizzes
                .ToListAsync();

            return Ok(upcomingQuizzes);
        }
    }
}
