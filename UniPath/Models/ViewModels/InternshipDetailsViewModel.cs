
using UniPath.Models;

namespace UniPath.ViewModels
{
    public class InternshipDetailsViewModel
    {
        public Internship Internship { get; set; } = null!;

        public string StudentName { get; set; } = "";

        public string? StudentMajorName { get; set; }

        public int CompletedHours { get; set; }

        public bool IsEligible { get; set; }

        public string EligibilityMessage { get; set; } = "";

        public int? MinimumRequiredHours { get; set; }

        public decimal? MatchScore { get; set; }

        public string? RecommendationExplanation { get; set; }

        public bool HasApplied { get; set; }

        public List<int> StudentSkillIds { get; set; } = new();

        public Dictionary<int, string> StudentSkillLevels { get; set; } = new();
    }
}
