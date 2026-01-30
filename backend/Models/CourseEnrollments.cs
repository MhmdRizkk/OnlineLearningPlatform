namespace OnlineLearningPlatform.API.Models
{
    public class CourseEnrollments
    {
        public int Id { get; set; }
        public int CourseId { get; set; }
        public int UserId { get; set; }
        public DateTime EnrolledAt { get; set; } = DateTime.UtcNow;

        public Course Course { get; set; }
        public User User { get; set; }
    }

}
