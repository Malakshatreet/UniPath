
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using UniPath.Models;

namespace UniPath.Data
{
    public class ApplicationDbContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDbContext(
            DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        // =====================================
        // Student Profile
        // =====================================

        public DbSet<Major> Majors { get; set; }
        public DbSet<Skill> Skills { get; set; }
        public DbSet<StudentSkill> StudentSkills { get; set; }
        public DbSet<Interest> Interests { get; set; }
        public DbSet<StudentInterest> StudentInterests { get; set; }
        public DbSet<StudentRolePreference> StudentRolePreferences { get; set; }

        // =====================================
        // Team Formation
        // =====================================

        public DbSet<Project> Projects { get; set; }
        public DbSet<Team> Teams { get; set; }
        public DbSet<TeamMember> TeamMembers { get; set; }
        public DbSet<TeamRecommendation> TeamRecommendations { get; set; }

        // =====================================
        // Internship
        // =====================================

        public DbSet<Company> Companies { get; set; }
        public DbSet<Internship> Internships { get; set; }
        public DbSet<InternshipApplication> InternshipApplications { get; set; }
        public DbSet<InternshipRecommendation> InternshipRecommendations { get; set; }
        public DbSet<InternshipRequirement> InternshipRequirements { get; set; }
        public DbSet<InternshipSkill> InternshipSkills { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // =====================================
            // Student Profile Tables
            // =====================================

            builder.Entity<Major>().ToTable("Major");
            builder.Entity<Skill>().ToTable("Skill");
            builder.Entity<Interest>().ToTable("Interest");

            builder.Entity<StudentSkill>().ToTable("StudentSkill");
            builder.Entity<StudentSkill>()
                .HasKey(x => new { x.StudentId, x.SkillId });

            builder.Entity<StudentInterest>().ToTable("StudentInterest");
            builder.Entity<StudentInterest>()
                .HasKey(x => new { x.StudentId, x.InterestId });

            builder.Entity<StudentRolePreference>()
                .ToTable("StudentRolePreference");

            builder.Entity<StudentRolePreference>()
                .HasKey(x => new { x.StudentId, x.PreferredRole });


            // =====================================
            // Project Table
            // =====================================

            builder.Entity<Project>()
                .ToTable("Project");

            builder.Entity<Project>()
                .HasKey(x => x.Id);

            builder.Entity<Project>()
                .Property(x => x.CreatedByStudentId)
                .HasMaxLength(450);


            // =====================================
            // Team Table
            // =====================================

            builder.Entity<Team>()
                .ToTable("Team");

            builder.Entity<Team>()
                .HasKey(x => x.Id);

            builder.Entity<Team>()
                .HasOne<Project>()
                .WithMany()
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Restrict);


            // =====================================
            // TeamMember Table
            // =====================================

            builder.Entity<TeamMember>()
                .ToTable("TeamMember");

            builder.Entity<TeamMember>()
                .HasKey(x => new { x.TeamId, x.StudentId });

            builder.Entity<TeamMember>()
                .Property(x => x.StudentId)
                .HasMaxLength(450);

            builder.Entity<TeamMember>()
                .HasOne<Team>()
                .WithMany()
                .HasForeignKey(x => x.TeamId)
                .OnDelete(DeleteBehavior.Cascade);


            // =====================================
            // TeamRecommendation Table
            // =====================================

            builder.Entity<TeamRecommendation>()
                .ToTable("TeamRecommendation");

            builder.Entity<TeamRecommendation>()
                .HasKey(x => x.Id);

            builder.Entity<TeamRecommendation>()
                .Property(x => x.StudentId)
                .HasMaxLength(450);

            builder.Entity<TeamRecommendation>()
                .Property(x => x.MatchScore)
                .HasColumnType("decimal(5,2)");

            builder.Entity<TeamRecommendation>()
                .HasOne<Project>()
                .WithMany()
                .HasForeignKey(x => x.ProjectId)
                .OnDelete(DeleteBehavior.Cascade);


            // =====================================
            // Company Table
            // =====================================

            builder.Entity<Company>()
                .ToTable("Company");

            builder.Entity<Company>()
                .HasKey(x => x.Id);

            builder.Entity<Company>()
                .Property(x => x.Name)
                .HasMaxLength(200)
                .IsRequired();

            builder.Entity<Company>()
                .Property(x => x.Location)
                .HasMaxLength(200);

            builder.Entity<Company>()
                .Property(x => x.Website)
                .HasMaxLength(500);


            // =====================================
            // Internship Table
            // =====================================

            builder.Entity<Internship>()
                .ToTable("Internship");

            builder.Entity<Internship>()
                .HasKey(x => x.Id);

            builder.Entity<Internship>()
                .Property(x => x.Title)
                .HasMaxLength(200)
                .IsRequired();

            builder.Entity<Internship>()
                .Property(x => x.Location)
                .HasMaxLength(200);

            builder.Entity<Internship>()
                .Property(x => x.Status)
                .HasMaxLength(30)
                .IsRequired();

            builder.Entity<Internship>()
                .HasOne(x => x.Company)
                .WithMany(x => x.Internships)
                .HasForeignKey(x => x.CompanyId)
                .OnDelete(DeleteBehavior.NoAction);


            // =====================================
            // InternshipApplication Table
            // =====================================

            builder.Entity<InternshipApplication>()
                .ToTable("InternshipApplication");

            builder.Entity<InternshipApplication>()
                .HasKey(x => x.Id);

            builder.Entity<InternshipApplication>()
                .Property(x => x.StudentId)
                .HasMaxLength(450)
                .IsRequired();

            builder.Entity<InternshipApplication>()
                .Property(x => x.Status)
                .HasMaxLength(30)
                .IsRequired();

            builder.Entity<InternshipApplication>()
                .HasOne(x => x.Internship)
                .WithMany(x => x.Applications)
                .HasForeignKey(x => x.InternshipId)
                .OnDelete(DeleteBehavior.NoAction);


            // =====================================
            // InternshipRecommendation Table
            // =====================================

            builder.Entity<InternshipRecommendation>()
                .ToTable("InternshipRecommendation");

            builder.Entity<InternshipRecommendation>()
                .HasKey(x => x.Id);

            builder.Entity<InternshipRecommendation>()
                .Property(x => x.StudentId)
                .HasMaxLength(450)
                .IsRequired();

            builder.Entity<InternshipRecommendation>()
                .Property(x => x.MatchScore)
                .HasPrecision(18, 2);

            builder.Entity<InternshipRecommendation>()
                .HasOne(x => x.Internship)
                .WithMany(x => x.Recommendations)
                .HasForeignKey(x => x.InternshipId)
                .OnDelete(DeleteBehavior.NoAction);


            // =====================================
            // InternshipRequirement Table
            // =====================================

            builder.Entity<InternshipRequirement>()
                .ToTable("InternshipRequirement");

            builder.Entity<InternshipRequirement>()
                .HasKey(x => x.Id);

            builder.Entity<InternshipRequirement>()
                .HasOne(x => x.Internship)
                .WithMany(x => x.Requirements)
                .HasForeignKey(x => x.InternshipId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<InternshipRequirement>()
                .HasOne(x => x.Major)
                .WithMany()
                .HasForeignKey(x => x.MajorId)
                .OnDelete(DeleteBehavior.NoAction);


            // =====================================
            // InternshipSkill Table
            // =====================================

            builder.Entity<InternshipSkill>()
                .ToTable("InternshipSkill");

            builder.Entity<InternshipSkill>()
                .HasKey(x => new { x.InternshipId, x.SkillId });

            builder.Entity<InternshipSkill>()
                .Property(x => x.RequiredLevel)
                .HasMaxLength(30)
                .IsRequired();

            builder.Entity<InternshipSkill>()
                .HasOne(x => x.Internship)
                .WithMany(x => x.InternshipSkills)
                .HasForeignKey(x => x.InternshipId)
                .OnDelete(DeleteBehavior.NoAction);

            builder.Entity<InternshipSkill>()
                .HasOne(x => x.Skill)
                .WithMany()
                .HasForeignKey(x => x.SkillId)
                .OnDelete(DeleteBehavior.NoAction);
        }
    }
}
