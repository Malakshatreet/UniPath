
namespace UniPath.Models
{
    public class InternshipApplication
    {
        public int Id { get; set; }

        public int InternshipId { get; set; }

        public string StudentId { get; set; } = string.Empty;

        public DateTime AppliedAt { get; set; }

        public string Status { get; set; } = string.Empty;

        public string? CoverNote { get; set; }

        public Internship Internship { get; set; } = null!;
    }
}
