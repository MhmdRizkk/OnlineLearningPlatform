namespace OnlineLearningPlatformReal.API.DTOs.QuizAttempts
{
    public class SubmitAttemptDto
    {
        public List<QuestionAnswerDto> Answers { get; set; } = new();
    }
}
