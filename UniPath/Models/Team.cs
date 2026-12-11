
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace UniPath.Models
{
    [Table("Team")]
    public class Team
    {
        [Key]
        public int Id { get; set; }

        public int ProjectId { get; set; }

        [Required]
        [StringLength(150)]
        public string Name { get; set; } = "";

        public DateTime CreatedAt { get; set; }

        [Required]
        [StringLength(30)]
        public string Status { get; set; } = "Forming";
    }
}
