namespace UniPath.Models
{
    public class Company
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        public string? Location { get; set; }

        public string? Website { get; set; }

        public ICollection<Internship> Internships { get; set; }
            = new List<Internship>();
    }
}