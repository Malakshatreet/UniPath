
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UniPath.Data;
using UniPath.Models;
using UniPath.Models.ViewModels;

namespace UniPath.Controllers
{
    [Authorize]
    public class TeamController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public TeamController(
            ApplicationDbContext context,
            UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        public async Task<IActionResult> Formation(int? projectId)
        {
            var currentUserId = _userManager.GetUserId(User);

            if (string.IsNullOrEmpty(currentUserId))
                return Challenge();

            // Get the selected project
            var projectQuery = _context.Projects.AsQueryable();

            if (projectId.HasValue)
            {
                projectQuery = projectQuery.Where(
                    p => p.Id == projectId.Value);
            }
            else
            {
                projectQuery = projectQuery.Where(
                    p => p.Status == "Open");
            }

            var project = await projectQuery
                .OrderBy(p => p.Id)
                .FirstOrDefaultAsync();

            if (project == null)
                return NotFound("Project not found.");

            // Get team belonging to this project
            var team = await _context.Teams
                .FirstOrDefaultAsync(t => t.ProjectId == project.Id);

            var model = new TeamFormationViewModel
            {
                ProjectId = project.Id,
                ProjectTitle = project.Title,
                ProjectDescription = project.Description,
                TeamSize = project.TeamSize,
                ProjectStatus = project.Status
            };

            if (team != null)
            {
                model.TeamId = team.Id;
                model.TeamName = team.Name;
                model.TeamStatus = team.Status;

                // Get team members
                var members = await _context.TeamMembers
                    .Where(m => m.TeamId == team.Id)
                    .ToListAsync();

                var studentIds = members
                    .Select(m => m.StudentId)
                    .ToList();

                var students = await _context.Users
                    .Where(u => studentIds.Contains(u.Id))
                    .ToDictionaryAsync(u => u.Id);

                model.Members = members.Select(m =>
                {
                    students.TryGetValue(m.StudentId, out var student);

                    return new TeamMemberViewModel
                    {
                        TeamId = m.TeamId,
                        StudentId = m.StudentId,
                        FullName = student?.FullName ?? "Unknown Student",
                        Role = m.Role,
                        Status = m.Status,
                        JoinedAt = m.JoinedAt
                    };
                }).ToList();

                model.CurrentMemberCount = model.Members.Count;
            }

            // Get AI recommendations
            var recommendations = await _context.TeamRecommendations
                .Where(r => r.ProjectId == project.Id)
                .OrderByDescending(r => r.MatchScore)
                .ToListAsync();

            var existingMemberIds = model.Members
                .Select(m => m.StudentId)
                .ToHashSet();

            foreach (var recommendation in recommendations)
            {
                if (existingMemberIds.Contains(recommendation.StudentId))
                    continue;

                var student = await _context.Users
                    .FirstOrDefaultAsync(u => u.Id == recommendation.StudentId);

                if (student == null)
                    continue;

                var studentSkills = await _context.StudentSkills
                    .Where(s => s.StudentId == student.Id)
                    .Join(
                        _context.Skills,
                        ss => ss.SkillId,
                        skill => skill.Id,
                        (ss, skill) => skill.Name
                    )
                    .ToListAsync();

                var majorName = student.MajorId.HasValue
                    ? await _context.Majors
                        .Where(m => m.Id == student.MajorId.Value)
                        .Select(m => m.Name)
                        .FirstOrDefaultAsync()
                    : null;

                var preferredRole = await _context.StudentRolePreferences
                    .Where(r => r.StudentId == student.Id)
                    .Select(r => r.PreferredRole)
                    .FirstOrDefaultAsync();

                model.Recommendations.Add(
                    new StudentRecommendationViewModel
                    {
                        StudentId = student.Id,
                        FullName = student.FullName,
                        Major = majorName,
                        CompletedHours = student.CompletedHours ?? 0,
                        PreferredRole = preferredRole,
                        Skills = studentSkills,
                        MatchScore = recommendation.MatchScore,
                        Explanation = recommendation.Explanation
                    });
            }

            return View(model);
        }
    }
}
