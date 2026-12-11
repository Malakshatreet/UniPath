namespace UniPath.Models
{
    public class InternshipRecommendation
    {
        public int Id { get; set; }

        public int InternshipId { get; set; }

        public string StudentId { get; set; } = string.Empty;

        public decimal MatchScore { get; set; }

        public string? Explanation { get; set; }

        public DateTime CreatedAt { get; set; }

        public Internship Internship { get; set; } = null!;
    }
}