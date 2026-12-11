namespace UniPath.Models
{
    public class Internship
    {
        public int Id { get; set; }

        public int CompanyId { get; set; }

        public string Title { get; set; } = string.Empty;

        public string? Description { get; set; }

        public string? Location { get; set; }

        public DateTime? Deadline { get; set; }

        public string Status { get; set; } = string.Empty;

        public DateTime CreatedAt { get; set; }

        public Company Company { get; set; } = null!;

        public ICollection<InternshipApplication> Applications { get; set; }
            = new List<InternshipApplication>();

        public ICollection<InternshipRecommendation> Recommendations { get; set; }
            = new List<InternshipRecommendation>();

        public ICollection<InternshipRequirement> Requirements { get; set; }
            = new List<InternshipRequirement>();

        public ICollection<InternshipSkill> InternshipSkills { get; set; }
            = new List<InternshipSkill>();
    }
}