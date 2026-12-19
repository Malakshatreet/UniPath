
using Microsoft.AspNetCore.Mvc.Rendering;

namespace UniPath.ViewModels
{
    public class InternshipIndexViewModel
    {
        // Internship cards
        public List<InternshipCardViewModel> Internships { get; set; }
            = new();

        // Dropdowns
        public List<SelectListItem> Majors { get; set; }
            = new();

        public List<SelectListItem> Locations { get; set; }
            = new();

        // Filters
        public string? SearchTerm { get; set; }

        public int? SelectedMajorId { get; set; }

        public string EligibilityFilter { get; set; } = "all";

        public string? SelectedLocation { get; set; }

        // Current student information
        public int? StudentMajorId { get; set; }

        public int StudentCompletedHours { get; set; }
    }

    public class InternshipCardViewModel
    {
        public int Id { get; set; }

        public string Title { get; set; } = "";

        public string? Description { get; set; }

        public string CompanyName { get; set; } = "";

        public string? CompanyLocation { get; set; }

        public string? Location { get; set; }

        public DateTime? Deadline { get; set; }

        public List<string> Skills { get; set; } = new();

        public List<string> AcceptedMajors { get; set; } = new();

        public int? MinimumHours { get; set; }

        public bool IsEligible { get; set; }

        public string EligibilityMessage { get; set; } = "";
    }
}
