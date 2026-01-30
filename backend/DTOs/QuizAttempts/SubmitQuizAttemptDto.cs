using System.ComponentModel.DataAnnotations;

namespace OnlineLearningPlatform.API.DTOs.QuizAttempts
{
    public class SubmitQuizAttemptDto
    {
        [Required] public int QuizId { get; set; }
        [Required] public List<SubmitQuizAnswerDto> Answers { get; set; } = new();
    }

    public class SubmitQuizAnswerDto
    {
        [Required] public int QuestionId { get; set; }
        public int? AnswerId { get; set; }                // for MCQ
        public string? StudentTextAnswer { get; set; }    // for text questions
    }
}
