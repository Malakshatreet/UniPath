
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniPath.Data;
using UniPath.ViewModels;

namespace UniPath.Controllers
{
    [Authorize(Roles = "Admin")]
    public class AdminController : Controller
    {
        private readonly ApplicationDbContext _context;

        public AdminController(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<IActionResult> Dashboard()
        {
            var model = new AdminDashboardViewModel();

            // =====================================
            // 1. Summary Cards
            // =====================================

            model.TotalStudents = await _context.Users.CountAsync();

            model.TotalCompanies = await _context.Companies.CountAsync();

            model.OpenInternships = await _context.Internships
                .CountAsync(i => i.Status == "Open");

            model.PendingApplications = await _context.InternshipApplications
                .CountAsync(a => a.Status == "Pending");


            // =====================================
            // 2. Application Statistics
            // =====================================

            model.TotalApplications = await _context.InternshipApplications
                .CountAsync();

            model.AcceptedApplications = await _context.InternshipApplications
                .CountAsync(a => a.Status == "Accepted");

            model.RejectedApplications = await _context.InternshipApplications
                .CountAsync(a => a.Status == "Rejected");


            // =====================================
            // 3. Students By Major
            // =====================================

            var majors = await _context.Majors
                .AsNoTracking()
                .ToListAsync();

            var majorCounts = await _context.Users
                .Where(u => u.MajorId != null)
                .GroupBy(u => u.MajorId)
                .Select(g => new
                {
                    MajorId = g.Key,
                    Count = g.Count()
                })
                .ToListAsync();

            model.StudentsByMajor = majors
                .Select(m => new MajorStatisticViewModel
                {
                    MajorName = m.Name,
                    StudentCount = majorCounts
                        .FirstOrDefault(x => x.MajorId == m.Id)?.Count ?? 0
                })
                .Where(x => x.StudentCount > 0)
                .OrderByDescending(x => x.StudentCount)
                .ToList();


            // =====================================
            // 4. Applications Chart - Last 6 Months
            // =====================================

            var today = DateTime.Today;

            var firstMonth = new DateTime(
                today.Year, today.Month, 1).AddMonths(-5);

            var nextMonth = new DateTime(
                today.Year, today.Month, 1).AddMonths(1);

            var applicationDates = await _context.InternshipApplications
                .Where(a => a.AppliedAt >= firstMonth &&
                            a.AppliedAt < nextMonth)
                .Select(a => a.AppliedAt)
                .ToListAsync();

            for (int i = 0; i < 6; i++)
            {
                var month = firstMonth.AddMonths(i);

                model.ApplicationsChart.Add(
                    new ApplicationChartViewModel
                    {
                        Month = month.ToString("MMM yyyy"),
                        Count = applicationDates.Count(d =>
                            d.Year == month.Year &&
                            d.Month == month.Month)
                    });
            }


            // =====================================
            // 5. Recent Applications
            // =====================================

            var recentApplications = await _context.InternshipApplications
                .AsNoTracking()
                .OrderByDescending(a => a.AppliedAt)
                .Take(5)
                .Select(a => new
                {
                    a.StudentId,
                    a.AppliedAt,
                    a.Status,
                    InternshipTitle = a.Internship.Title,
                    CompanyName = a.Internship.Company.Name
                })
                .ToListAsync();

            var studentIds = recentApplications
                .Select(a => a.StudentId)
                .Distinct()
                .ToList();

            var studentNames = await _context.Users
                .Where(u => studentIds.Contains(u.Id))
                .Select(u => new
                {
                    u.Id,
                    u.FullName,
                    u.Email
                })
                .ToDictionaryAsync(u => u.Id);

            model.RecentApplications = recentApplications
                .Select(a => new RecentApplicationViewModel
                {
                    StudentName = studentNames.TryGetValue(
                        a.StudentId, out var student)
                        ? student.FullName ?? student.Email ?? "Unknown Student"
                        : "Unknown Student",

                    InternshipTitle = a.InternshipTitle,
                    CompanyName = a.CompanyName,
                    AppliedAt = a.AppliedAt,
                    Status = a.Status
                })
                .ToList();


            // =====================================
            // 6. Team Formation Statistics
            // =====================================

            model.TotalTeams = await _context.Teams.CountAsync();

            model.TotalTeamMembers = await _context.TeamMembers
                .CountAsync();

            model.StudentsInTeams = await _context.TeamMembers
                .Select(tm => tm.StudentId)
                .Distinct()
                .CountAsync();

            model.StudentsWithoutTeams = Math.Max(
                0,
                model.TotalStudents - model.StudentsInTeams
            );


            // =====================================
            // 7. Most Common Student Skills
            // =====================================

            var skillCounts = await (
                from studentSkill in _context.StudentSkills
                join skill in _context.Skills
                    on studentSkill.SkillId equals skill.Id
                group studentSkill by new
                {
                    skill.Id,
                    skill.Name
                }
                into skillGroup
                select new
                {
                    SkillName = skillGroup.Key.Name,
                    StudentCount = skillGroup
                        .Select(x => x.StudentId)
                        .Distinct()
                        .Count()
                }
            )
            .OrderByDescending(x => x.StudentCount)
            .Take(5)
            .ToListAsync();

            model.PopularSkills = skillCounts
                .Select(s => new SkillStatisticViewModel
                {
                    SkillName = s.SkillName,
                    StudentCount = s.StudentCount,

                    Percentage = model.TotalStudents > 0
                        ? Math.Round(
                            (double)s.StudentCount /
                            model.TotalStudents * 100, 1)
                        : 0
                })
                .ToList();


            // =====================================
            // 8. Internships Closing Soon
            // =====================================

            var closingDate = today.AddDays(30);

            model.ClosingSoon = await _context.Internships
                .AsNoTracking()
                .Where(i =>
                    i.Status == "Open" &&
                    i.Deadline != null &&
                    i.Deadline >= today &&
                    i.Deadline <= closingDate)
                .OrderBy(i => i.Deadline)
                .Take(4)
                .Select(i => new ClosingInternshipViewModel
                {
                    Title = i.Title,
                    CompanyName = i.Company.Name,
                    Deadline = i.Deadline!.Value
                })
                .ToListAsync();


            return View("~/Views/Admin/Dashboard.cshtml", model);
        }
    }
}
