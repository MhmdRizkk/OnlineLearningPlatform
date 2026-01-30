namespace OnlineLearningPlatformReal.API.DTOs.QuizAttempts
{
    public class QuestionAnswerDto
    {
        public Guid QuestionId { get; set; }

        // For:
        // - MCQ → one item
        // - MSQ → multiple items
        public List<Guid> AnswerIds { get; set; } = new();

        // Used only for SHORT answer questions
        public string? FreeText { get; set; }
    }
}
