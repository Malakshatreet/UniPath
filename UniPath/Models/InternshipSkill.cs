namespace UniPath.Models
{
    public class InternshipSkill
    {
        public int InternshipId { get; set; }

        public int SkillId { get; set; }

        public string RequiredLevel { get; set; } = string.Empty;

        public int Importance { get; set; }

        public Internship Internship { get; set; } = null!;

        public Skill Skill { get; set; } = null!;
    }
}