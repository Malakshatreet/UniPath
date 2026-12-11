
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.EntityFrameworkCore;
using UniPath.Data;
using UniPath.Models;
using UniPath.ViewModels;

namespace UniPath.Controllers
{
    [Authorize]
    public class InternshipsController : Controller
    {
        private readonly ApplicationDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;

        public InternshipsController(
            ApplicationDbContext context,
            UserManager<ApplicationUser> userManager)
        {
            _context = context;
            _userManager = userManager;
        }

        // =====================================
        // Internship Index
        // =====================================

        [HttpGet]
        public async Task<IActionResult> Index(
            string? search,
            int? majorId,
            string? eligibility)
        {
            var user = await _userManager.GetUserAsync(User);

            if (user == null)
                return Challenge();

            int completedHours = user.CompletedHours ?? 0;

            var internships = await _context.Internships
                .AsNoTracking()
                .Include(i => i.Company)
                .Include(i => i.Requirements)
                    .ThenInclude(r => r.Major)
                .Include(i => i.InternshipSkills)
                    .ThenInclude(s => s.Skill)
                .Where(i =>
                    i.Status == "Open" &&
                    (i.Deadline == null ||
                     i.Deadline >= DateTime.Today))
                .ToListAsync();

            // Search
            if (!string.IsNullOrWhiteSpace(search))
            {
                string term = search.Trim().ToLower();

                internships = internships.Where(i =>
                    i.Title.ToLower().Contains(term) ||
                    (i.Description != null &&
                     i.Description.ToLower().Contains(term)) ||
                    (i.Company.Name != null &&
                     i.Company.Name.ToLower().Contains(term)) ||
                    i.InternshipSkills.Any(s =>
                        s.Skill.Name.ToLower().Contains(term))
                ).ToList();
            }

            // Filter by Major
            if (majorId.HasValue)
            {
                internships = internships
                    .Where(i => i.Requirements.Any(
                        r => r.MajorId == majorId.Value))
                    .ToList();
            }

            // Build Internship Cards
            var cards = internships.Select(i =>
            {
                var matchingRequirement = i.Requirements
                    .Where(r => r.MajorId == user.MajorId)
                    .OrderBy(r => r.MinimumCompletedHours)
                    .FirstOrDefault();

                bool hasRequirement = matchingRequirement != null;

                bool isEligible = hasRequirement &&
                    completedHours >=
                    matchingRequirement!.MinimumCompletedHours;

                string eligibilityMessage;

                if (!hasRequirement)
                {
                    eligibilityMessage = "Your major is not listed";
                }
                else if (isEligible)
                {
                    eligibilityMessage = "You meet the requirements";
                }
                else
                {
                    int required =
                        matchingRequirement!.MinimumCompletedHours;

                    eligibilityMessage =
                        $"Requires {required} hours. You have {completedHours}";
                }

                return new InternshipCardViewModel
                {
                    Id = i.Id,
                    Title = i.Title,
                    Description = i.Description,
                    CompanyName = i.Company.Name,
                    CompanyLocation = i.Company.Location,
                    Location = i.Location,
                    Deadline = i.Deadline,

                    Skills = i.InternshipSkills
                        .Where(s => s.Skill != null)
                        .Select(s => s.Skill.Name)
                        .Distinct()
                        .ToList(),

                    AcceptedMajors = i.Requirements
                        .Where(r => r.Major != null)
                        .Select(r => r.Major.Name)
                        .Distinct()
                        .ToList(),

                    MinimumHours =
                        matchingRequirement?.MinimumCompletedHours,

                    IsEligible = isEligible,

                    EligibilityMessage = eligibilityMessage
                };
            }).ToList();

            // Filter by Eligibility
            if (eligibility == "eligible")
            {
                cards = cards
                    .Where(x => x.IsEligible)
                    .ToList();
            }
            else if (eligibility == "noteligible")
            {
                cards = cards
                    .Where(x => !x.IsEligible)
                    .ToList();
            }

            // Build Index ViewModel
            var model = new InternshipIndexViewModel
            {
                Internships = cards,

                Majors = await _context.Majors
                    .AsNoTracking()
                    .OrderBy(m => m.Name)
                    .Select(m => new SelectListItem
                    {
                        Value = m.Id.ToString(),
                        Text = m.Name
                    })
                    .ToListAsync(),

                SearchTerm = search,
                SelectedMajorId = majorId,
                EligibilityFilter = eligibility ?? "all",

                StudentMajorId = user.MajorId,
                StudentCompletedHours = completedHours
            };

            return View(model);
        }

        // =====================================
        // Internship Details
        // =====================================

        [HttpGet]
        public async Task<IActionResult> Details(int id)
        {
            var user = await _userManager.GetUserAsync(User);

            if (user == null)
                return Challenge();

            var internship = await _context.Internships
                .AsNoTracking()
                .Include(i => i.Company)
                .Include(i => i.Requirements)
                    .ThenInclude(r => r.Major)
                .Include(i => i.InternshipSkills)
                    .ThenInclude(s => s.Skill)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (internship == null)
                return NotFound();

            // Student Skills
            var studentSkills = await _context.StudentSkills
                .AsNoTracking()
                .Where(s => s.StudentId == user.Id)
                .ToListAsync();

            // Student Major
            string? majorName = null;

            if (user.MajorId.HasValue)
            {
                majorName = await _context.Majors
                    .AsNoTracking()
                    .Where(m => m.Id == user.MajorId.Value)
                    .Select(m => m.Name)
                    .FirstOrDefaultAsync();
            }

            // Academic Eligibility
            var matchingRequirement = internship.Requirements
                .FirstOrDefault(r => r.MajorId == user.MajorId);

            bool isEligible;
            string eligibilityMessage;

            if (internship.Requirements.Count == 0)
            {
                isEligible = true;
                eligibilityMessage =
                    "No specific academic requirements";
            }
            else if (matchingRequirement == null)
            {
                isEligible = false;
                eligibilityMessage =
                    "Your major is not listed for this internship";
            }
            else if ((user.CompletedHours ?? 0) <
                     matchingRequirement.MinimumCompletedHours)
            {
                isEligible = false;

                eligibilityMessage =
                    $"You need {matchingRequirement.MinimumCompletedHours} " +
                    $"completed hours. You currently have " +
                    $"{user.CompletedHours ?? 0}.";
            }
            else
            {
                isEligible = true;
                eligibilityMessage =
                    "You meet the academic requirements";
            }

            // AI Recommendation
            var recommendation = await _context.InternshipRecommendations
                .AsNoTracking()
                .FirstOrDefaultAsync(r =>
                    r.InternshipId == id &&
                    r.StudentId == user.Id);

            // Already Applied
            bool hasApplied = await _context.InternshipApplications
                .AnyAsync(a =>
                    a.InternshipId == id &&
                    a.StudentId == user.Id);

            // Build ViewModel
            var model = new InternshipDetailsViewModel
            {
                Internship = internship,

                StudentName =
                    user.FullName ?? user.UserName ?? "",

                StudentMajorName = majorName,

                CompletedHours = user.CompletedHours ?? 0,

                IsEligible = isEligible,

                EligibilityMessage = eligibilityMessage,

                MinimumRequiredHours =
                    matchingRequirement?.MinimumCompletedHours,

                MatchScore = recommendation?.MatchScore,

                RecommendationExplanation =
                    recommendation?.Explanation,

                HasApplied = hasApplied,

                StudentSkillIds = studentSkills
                    .Select(s => s.SkillId)
                    .Distinct()
                    .ToList(),

                StudentSkillLevels = studentSkills
                    .GroupBy(s => s.SkillId)
                    .ToDictionary(
                        g => g.Key,
                        g => g.First().Level
                    )
            };

            ViewBag.StudentMajorId = user.MajorId;

            return View(model);
        }

        // =====================================
        // Apply for Internship
        // =====================================

        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Apply(int id)
        {
            var user = await _userManager.GetUserAsync(User);

            if (user == null)
                return Challenge();

            var internship = await _context.Internships
                .Include(i => i.Requirements)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (internship == null)
                return NotFound();

            // Check availability
            if (internship.Status != "Open" ||
                (internship.Deadline.HasValue &&
                 internship.Deadline.Value.Date < DateTime.Today))
            {
                TempData["Error"] =
                    "This internship is no longer available.";

                return RedirectToAction("Details", new { id });
            }

            // Check duplicate application
            bool alreadyApplied = await _context.InternshipApplications
                .AnyAsync(a =>
                    a.InternshipId == id &&
                    a.StudentId == user.Id);

            if (alreadyApplied)
            {
                TempData["Error"] =
                    "You have already applied for this internship.";

                return RedirectToAction("Details", new { id });
            }

            // Check academic eligibility
            var requirement = internship.Requirements
                .FirstOrDefault(r => r.MajorId == user.MajorId);

            if (internship.Requirements.Any())
            {
                if (requirement == null ||
                    (user.CompletedHours ?? 0) <
                    requirement.MinimumCompletedHours)
                {
                    TempData["Error"] =
                        "You are not eligible for this internship.";

                    return RedirectToAction("Details", new { id });
                }
            }

            // Create application
            var application = new InternshipApplication
            {
                InternshipId = id,
                StudentId = user.Id,
                AppliedAt = DateTime.Now,
                Status = "Pending"
            };

            _context.InternshipApplications.Add(application);

            await _context.SaveChangesAsync();

            TempData["Success"] =
                "Your internship application has been submitted successfully!";

            return RedirectToAction("MyApplications", "Student");
        }
    }
}
