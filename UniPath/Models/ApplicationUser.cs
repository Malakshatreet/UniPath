using Microsoft.AspNetCore.Identity;

namespace UniPath.Models
{
    public class ApplicationUser : IdentityUser
    {
        public string? FullName { get; set; }

        public int? MajorId { get; set; }

        public int? CompletedHours { get; set; }

        public int? GraduationYear { get; set; }
    }
}