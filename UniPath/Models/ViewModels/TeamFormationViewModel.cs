
using System.ComponentModel.DataAnnotations;

namespace UniPath.Models.ViewModels
{
    public class TeamFormationViewModel
    {
        // Project Information
        public int ProjectId { get; set; }

        public string ProjectTitle { get; set; } = "";

        public string? ProjectDescription { get; set; }

        public int TeamSize { get; set; }

        public string ProjectStatus { get; set; } = "Open";


        // Team Information
        public int? TeamId { get; set; }

        public string TeamName { get; set; } = "";

        public string TeamStatus { get; set; } = "Forming";

        public int CurrentMemberCount { get; set; }

        public int RemainingSlots =>
            Math.Max(0, TeamSize - CurrentMemberCount);


        // Team Members
        public List<TeamMemberViewModel> Members { get; set; }
            = new();


        // AI Recommended Students
        public List<StudentRecommendationViewModel> Recommendations
        { get; set; } = new();


        // Invitation
        public string? InvitationMessage { get; set; }
    }


    public class TeamMemberViewModel
    {
        public int TeamId { get; set; }

        public string StudentId { get; set; } = "";

        public string FullName { get; set; } = "";

        public string? Role { get; set; }

        public string Status { get; set; } = "Active";

        public DateTime JoinedAt { get; set; }
    }


    public class StudentRecommendationViewModel
    {
        public string StudentId { get; set; } = "";

        public string FullName { get; set; } = "";

        public string? Major { get; set; }

        public int CompletedHours { get; set; }

        public string? PreferredRole { get; set; }

        public List<string> Skills { get; set; } = new();

        public decimal MatchScore { get; set; }

        public string? Explanation { get; set; }
    }
}
