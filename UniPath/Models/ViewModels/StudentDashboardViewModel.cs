namespace UniPath.Models.ViewModels
{
    public class StudentDashboardViewModel
    {
        public string StudentName { get; set; } = "Student";

        public string MajorName { get; set; } = "Not specified";

        public int? CompletedHours { get; set; }

        public int? GraduationYear { get; set; }
    }
}