
using Microsoft.AspNetCore.Mvc.Rendering;

namespace UniPath.Models.ViewModels
{
    public class StudentProfileViewModel
    {
        // Academic Information
        public string FullName { get; set; } = "";
        public string Email { get; set; } = "";
        public int? MajorId { get; set; }
        public int? CompletedHours { get; set; }
        public int? GraduationYear { get; set; }

        // Dropdown data
        public List<SelectListItem> Majors { get; set; } = new();

        // Technical Skills
        public int? PrimarySkillId { get; set; }
        public string SkillLevel { get; set; } = "Beginner";
        public List<int> SelectedSkillIds { get; set; } = new();
        public List<SelectListItem> Skills { get; set; } = new();

        // Interests
        public List<int> SelectedInterestIds { get; set; } = new();
        public List<SelectListItem> Interests { get; set; } = new();

        // Project Preferences
        public string PreferredRole { get; set; } = "";
        public List<string> SelectedRoles { get; set; } = new();
        public List<string> AvailableRoles { get; set; } = new();
    }
}
