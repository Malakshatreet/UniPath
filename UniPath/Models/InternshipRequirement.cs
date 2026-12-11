namespace UniPath.Models
{
    public class InternshipRequirement
    {
        public int Id { get; set; }

        public int InternshipId { get; set; }

        public int MajorId { get; set; }

        public int MinimumCompletedHours { get; set; }

        public Internship Internship { get; set; } = null!;

        public Major Major { get; set; } = null!;
    }
}