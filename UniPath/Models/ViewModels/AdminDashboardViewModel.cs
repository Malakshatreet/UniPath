
namespace UniPath.ViewModels
{
    public class AdminDashboardViewModel
    {
        // Summary Cards
        public int TotalStudents { get; set; }
        public int TotalCompanies { get; set; }
        public int OpenInternships { get; set; }
        public int PendingApplications { get; set; }

        // Application Statistics
        public int TotalApplications { get; set; }
        public int AcceptedApplications { get; set; }
        public int RejectedApplications { get; set; }

        // Students by Major
        public List<MajorStatisticViewModel> StudentsByMajor { get; set; } = new();

        // Applications Chart
        public List<ApplicationChartViewModel> ApplicationsChart { get; set; } = new();

        // Recent Applications
        public List<RecentApplicationViewModel> RecentApplications { get; set; } = new();

        // Team Statistics
        public int TotalTeams { get; set; }
        public int TotalTeamMembers { get; set; }
        public int StudentsInTeams { get; set; }
        public int StudentsWithoutTeams { get; set; }

        // Popular Skills
        public List<SkillStatisticViewModel> PopularSkills { get; set; } = new();

        // Closing Soon
        public List<ClosingInternshipViewModel> ClosingSoon { get; set; } = new();
    }

    public class MajorStatisticViewModel
    {
        public string MajorName { get; set; } = string.Empty;
        public int StudentCount { get; set; }
    }

    public class ApplicationChartViewModel
    {
        public string Month { get; set; } = string.Empty;
        public int Count { get; set; }
    }

    public class RecentApplicationViewModel
    {
        public string StudentName { get; set; } = string.Empty;
        public string InternshipTitle { get; set; } = string.Empty;
        public string CompanyName { get; set; } = string.Empty;
        public DateTime AppliedAt { get; set; }
        public string Status { get; set; } = string.Empty;
    }

    public class SkillStatisticViewModel
    {
        public string SkillName { get; set; } = string.Empty;
        public int StudentCount { get; set; }
        public double Percentage { get; set; }
    }

    public class ClosingInternshipViewModel
    {
        public string Title { get; set; } = string.Empty;
        public string CompanyName { get; set; } = string.Empty;
        public DateTime Deadline { get; set; }
    }
}
