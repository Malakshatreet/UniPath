
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace UniPath.Models
{
    [Table("Project")]
    public class Project
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [StringLength(200)]
        public string Title { get; set; } = "";

        public string? Description { get; set; }

        [Required]
        public string CreatedByStudentId { get; set; } = "";

        public int TeamSize { get; set; }

        [Required]
        [StringLength(30)]
        public string Status { get; set; } = "Open";

        public DateTime CreatedAt { get; set; }
    }
}
