
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace UniPath.Models
{
    [Table("TeamRecommendation")]
    public class TeamRecommendation
    {
        [Key]
        public int Id { get; set; }

        public int ProjectId { get; set; }

        [Required]
        public string StudentId { get; set; } = "";

        [Column(TypeName = "decimal(5,2)")]
        public decimal MatchScore { get; set; }

        public string? Explanation { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}
