using System.ComponentModel.DataAnnotations;

namespace OnlineLearningPlatform.API.DTOs.Questions
{
    public class QuestionCreateDto
    {
        [Required]
        public int QuizId { get; set; }

        [Required]
        public string QuestionText { get; set; } = string.Empty;

        [Required]
        public string QuestionType { get; set; } = string.Empty;

        public List<AnswerCreateItemDto>? Answers { get; set; }
    }

    public class AnswerCreateItemDto
    {
        public string Text { get; set; } = string.Empty;
        public bool IsCorrect { get; set; }
    }
}
