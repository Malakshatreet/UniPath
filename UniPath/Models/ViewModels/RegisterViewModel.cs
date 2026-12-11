
using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc.Rendering;

namespace UniPath.Models.ViewModels
{
    public class RegisterViewModel
    {
        [Required(ErrorMessage = "Full name is required.")]
        [StringLength(100)]
        [Display(Name = "Full Name")]
        public string FullName { get; set; } = string.Empty;

        [Required(ErrorMessage = "University email is required.")]
        [EmailAddress(ErrorMessage = "Enter a valid email address.")]
        [Display(Name = "University Email")]
        public string Email { get; set; } = string.Empty;

        [Required(ErrorMessage = "Please select your major.")]
        [Display(Name = "Academic Major")]
        public int? MajorId { get; set; }

        [Required(ErrorMessage = "Please select your graduation year.")]
        [Range(2026, 2028, ErrorMessage = "Select a valid graduation year.")]
        [Display(Name = "Expected Graduation Year")]
        public int? GraduationYear { get; set; }

        [Required]
        [DataType(DataType.Password)]
        [StringLength(100, MinimumLength = 6,
            ErrorMessage = "Password must be at least 6 characters.")]
        public string Password { get; set; } = string.Empty;

        [Required]
        [DataType(DataType.Password)]
        [Compare("Password",
            ErrorMessage = "Passwords do not match.")]
        [Display(Name = "Confirm Password")]
        public string ConfirmPassword { get; set; } = string.Empty;

        public IEnumerable<SelectListItem> Majors { get; set; }
            = new List<SelectListItem>();

        public IEnumerable<SelectListItem> GraduationYears { get; set; }
            = new List<SelectListItem>();
    }
}
