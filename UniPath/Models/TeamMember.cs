
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace UniPath.Models
{
    [Table("TeamMember")]
    public class TeamMember
    {
        public int TeamId { get; set; }

        [Required]
        public string StudentId { get; set; } = "";

        [StringLength(100)]
        public string? Role { get; set; }

        public DateTime JoinedAt { get; set; }

        [Required]
        [StringLength(30)]
        public string Status { get; set; } = "Active";
    }
}
