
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

        // GET: Internships
        [HttpGet]
        public async Task<IActionResult> Index(
            string? search,
            int? majorId,
            string? location,
            string? eligibility)
        {
            // Get current student
            var student = await _userManager.GetUserAsync(User);

            if (student == null)
                return Challenge();

            int completedHours = student.CompletedHours ?? 0;
            int? studentMajorId = student.MajorId;

            // Base query
            var query = _context.Internships
                .Include(i => i.Company)
                .Include(i => i.Requirements)
                    .ThenInclude(r => r.Major)
                .Include(i => i.InternshipSkills)
                    .ThenInclude(s => s.Skill)
                .AsQueryable();

            // Search by title, company or skills
            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(i =>
                    i.Title.Contains(search) ||
                    (i.Company != null &&
                     i.Company.Name.Contains(search)) ||
                    i.InternshipSkills.Any(s =>
                        s.Skill != null &&
                        s.Skill.Name.Contains(search)));
            }

            // Filter by major
            if (majorId.HasValue)
            {
                query = query.Where(i =>
                    i.Requirements.Any(r =>
                        r.MajorId == majorId.Value));
            }

            // Filter by location
            if (!string.IsNullOrWhiteSpace(location))
            {
                query = query.Where(i =>
                    i.Company != null &&
                    i.Company.Location == location);
            }

            // Filter by eligibility
            if (eligibility == "eligible")
            {
                query = query.Where(i =>
                    i.Requirements.Any(r =>
                        r.MajorId == studentMajorId &&
                        r.MinimumCompletedHours <= completedHours));
            }
            else if (eligibility == "noteligible")
            {
                query = query.Where(i =>
                    !i.Requirements.Any(r =>
                        r.MajorId == studentMajorId &&
                        r.MinimumCompletedHours <= completedHours));
            }

            // Get filtered internships
            var internships = await query.ToListAsync();

            // Map database records to cards
            var internshipCards = internships.Select(i =>
            {
                var requirement = i.Requirements
                    .FirstOrDefault(r => r.MajorId == studentMajorId);

                bool isEligible =
                    requirement != null &&
                    completedHours >= requirement.MinimumCompletedHours;

                string eligibilityMessage;

                if (requirement == null)
                {
                    eligibilityMessage =
                        "Your major is not currently accepted for this internship.";
                }
                else if (isEligible)
                {
                    eligibilityMessage =
                        "You meet the academic requirements for this internship.";
                }
                else
                {
                    eligibilityMessage =
                        $"You need {requirement.MinimumCompletedHours - completedHours} more completed hours.";
                }

                return new InternshipCardViewModel
                {
                    Id = i.Id,
                    Title = i.Title,
                    Description = i.Description,

                    CompanyName = i.Company?.Name ?? "Unknown Company",
                    CompanyLocation = i.Company?.Location,
                    Location = i.Company?.Location,

                    Deadline = i.Deadline,

                    Skills = i.InternshipSkills
                        .Where(s => s.Skill != null)
                        .Select(s => s.Skill!.Name)
                        .ToList(),

                    AcceptedMajors = i.Requirements
                        .Where(r => r.Major != null)
                        .Select(r => r.Major!.Name)
                        .Distinct()
                        .ToList(),

                    MinimumHours = requirement?.MinimumCompletedHours,

                    IsEligible = isEligible,

                    EligibilityMessage = eligibilityMessage
                };
            }).ToList();

            // Get majors dynamically
            var majors = await _context.Majors
                .OrderBy(m => m.Name)
                .Select(m => new SelectListItem
                {
                    Value = m.Id.ToString(),
                    Text = m.Name
                })
                .ToListAsync();

            // Get locations dynamically from companies
            var locations = await _context.Companies
                .Where(c => c.Location != null && c.Location != "")
                .Select(c => c.Location!)
                .Distinct()
                .OrderBy(l => l)
                .ToListAsync();

            var locationItems = locations.Select(l =>
                new SelectListItem
                {
                    Value = l,
                    Text = l
                }).ToList();

            // Build page ViewModel
            var viewModel = new InternshipIndexViewModel
            {
                Internships = internshipCards,
                Majors = majors,
                Locations = locationItems,

                SearchTerm = search,
                SelectedMajorId = majorId,
                SelectedLocation = location,
                EligibilityFilter = eligibility ?? "all",

                StudentMajorId = studentMajorId,
                StudentCompletedHours = completedHours
            };

            return View(viewModel);
        }

        // GET: Internships/Details/5
        [HttpGet]
        public async Task<IActionResult> Details(int id)
        {
            // Get current student
            var user = await _userManager.GetUserAsync(User);

            if (user == null)
                return Challenge();

            // Get internship with related data
            var internship = await _context.Internships
                .Include(i => i.Company)
                .Include(i => i.Requirements)
                    .ThenInclude(r => r.Major)
                .Include(i => i.InternshipSkills)
                    .ThenInclude(s => s.Skill)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (internship == null)
                return NotFound();

            // Get student academic information
            int? studentMajorId = user.MajorId;
            int completedHours = user.CompletedHours ?? 0;

            // Get student's major name
            string? studentMajorName = null;

            if (studentMajorId.HasValue)
            {
                studentMajorName = await _context.Majors
                    .Where(m => m.Id == studentMajorId.Value)
                    .Select(m => m.Name)
                    .FirstOrDefaultAsync();
            }

            // Check if student already applied
            var hasApplied = await _context.InternshipApplications
                .AnyAsync(a =>
                    a.InternshipId == id &&
                    a.StudentId == user.Id);

            // Find academic requirement for student's major
            var requirement = internship.Requirements
                .FirstOrDefault(r => r.MajorId == studentMajorId);

            // Check eligibility
            bool isEligible =
                requirement != null &&
                completedHours >= requirement.MinimumCompletedHours;

            // Build eligibility message
            string eligibilityMessage;

            if (requirement == null)
            {
                eligibilityMessage =
                    "Your major is not currently accepted for this internship.";
            }
            else if (isEligible)
            {
                eligibilityMessage =
                    "You meet the academic requirements for this internship.";
            }
            else
            {
                int remainingHours =
                    requirement.MinimumCompletedHours - completedHours;

                eligibilityMessage =
                    $"You need {remainingHours} more completed hours.";
            }

            // Pass student major ID to ViewBag
            ViewBag.StudentMajorId = studentMajorId;

            // Build ViewModel
            var viewModel = new InternshipDetailsViewModel
            {
                Internship = internship,

                StudentName = user.FullName ?? user.UserName ?? "",

                StudentMajorName = studentMajorName,

                CompletedHours = completedHours,

                MinimumRequiredHours =
                    requirement?.MinimumCompletedHours,

                HasApplied = hasApplied,

                IsEligible = isEligible,

                EligibilityMessage = eligibilityMessage
            };

            return View(viewModel);
        }

        // POST: Internships/Apply/5
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> Apply(
            int id,
            string? coverNote)
        {
            var user = await _userManager.GetUserAsync(User);

            if (user == null)
                return Challenge();

            if (string.IsNullOrWhiteSpace(coverNote))
            {
                TempData["Error"] =
                    "Please write a cover note before applying.";

                return RedirectToAction(nameof(Details), new { id });
            }

            var internship = await _context.Internships
                .Include(i => i.Requirements)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (internship == null)
                return NotFound();

            // Check internship status
            if (!string.Equals(
                internship.Status?.Trim(),
                "Open",
                StringComparison.OrdinalIgnoreCase))
            {
                TempData["Error"] =
                    "This internship is not currently open.";

                return RedirectToAction(nameof(Details), new { id });
            }

            // Check deadline
            if (internship.Deadline.HasValue &&
                internship.Deadline.Value.Date < DateTime.Today)
            {
                TempData["Error"] =
                    "The application deadline has passed.";

                return RedirectToAction(nameof(Details), new { id });
            }

            // Check duplicate application
            var alreadyApplied = await _context.InternshipApplications
                .AnyAsync(a =>
                    a.InternshipId == id &&
                    a.StudentId == user.Id);

            if (alreadyApplied)
            {
                TempData["Error"] =
                    "You have already applied for this internship.";

                return RedirectToAction(nameof(Details), new { id });
            }

            // Check academic eligibility
            var requirement = internship.Requirements
                .FirstOrDefault(r => r.MajorId == user.MajorId);

            if (requirement == null ||
                (user.CompletedHours ?? 0) < requirement.MinimumCompletedHours)
            {
                TempData["Error"] =
                    "You do not meet the academic requirements for this internship.";

                return RedirectToAction(nameof(Details), new { id });
            }

            // Create application
            var application = new InternshipApplication
            {
                InternshipId = id,
                StudentId = user.Id,
                AppliedAt = DateTime.Now,
                Status = "Pending",
                CoverNote = coverNote.Trim()
            };

            _context.InternshipApplications.Add(application);

            await _context.SaveChangesAsync();

            TempData["Success"] =
                "Your application has been submitted successfully!";

            return RedirectToAction("MyApplications", "Student");
        }

        // POST: Internships/WithdrawApplication/5
        [HttpPost]
        [ValidateAntiForgeryToken]
        public async Task<IActionResult> WithdrawApplication(int id)
        {
            var user = await _userManager.GetUserAsync(User);

            if (user == null)
                return Challenge();

            var application = await _context.InternshipApplications
                .FirstOrDefaultAsync(a =>
                    a.Id == id &&
                    a.StudentId == user.Id);

            if (application == null)
                return NotFound();

            if (!string.Equals(
                application.Status?.Trim(),
                "Pending",
                StringComparison.OrdinalIgnoreCase))
            {
                TempData["Error"] =
                    "Only pending applications can be withdrawn.";

                return RedirectToAction("MyApplications", "Student");
            }

            application.Status = "Withdrawn";

            await _context.SaveChangesAsync();

            TempData["Success"] =
                "Your application has been withdrawn successfully.";

            return RedirectToAction("MyApplications", "Student");
        }
    }
}
