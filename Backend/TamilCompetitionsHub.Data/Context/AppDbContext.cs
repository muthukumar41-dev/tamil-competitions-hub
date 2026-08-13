using Microsoft.EntityFrameworkCore;
using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Data.Context;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<District> Districts => Set<District>();
    public DbSet<User> Users => Set<User>();
    public DbSet<Competition> Competitions => Set<Competition>();
    public DbSet<IdSequence> IdSequences => Set<IdSequence>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<District>(entity =>
        {
            entity.HasKey(d => d.DistrictId);
            entity.Property(d => d.NameEnglish).HasMaxLength(100).IsRequired();
            entity.Property(d => d.NameTamil).HasMaxLength(100).IsRequired();
            entity.HasIndex(d => d.NameEnglish).IsUnique();
        });

        modelBuilder.Entity<User>(entity =>
        {
            entity.HasKey(u => u.UserId);
            entity.Property(u => u.Username).HasMaxLength(100).IsRequired();
            entity.Property(u => u.PasswordHash).HasMaxLength(500).IsRequired();
            entity.Property(u => u.Name).HasMaxLength(150).IsRequired();
            entity.Property(u => u.Role).HasMaxLength(20).IsRequired();
            entity.Property(u => u.VolunteerCode).HasMaxLength(20);
            entity.Property(u => u.Status).HasMaxLength(20).IsRequired();
            entity.Property(u => u.MustChangePassword).IsRequired();
            entity.HasIndex(u => u.Username).IsUnique();
            entity.HasIndex(u => u.VolunteerCode).IsUnique().HasFilter("[VolunteerCode] IS NOT NULL");

            entity.HasOne(u => u.District)
                .WithMany(d => d.Volunteers)
                .HasForeignKey(u => u.DistrictId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        modelBuilder.Entity<IdSequence>(entity =>
        {
            entity.HasKey(s => s.Name);
            entity.Property(s => s.Name).HasMaxLength(50);
            entity.Property(s => s.LastValue).IsRequired();
        });

        modelBuilder.Entity<Competition>(entity =>
        {
            entity.HasKey(c => c.CompetitionId);
            entity.Property(c => c.CompetitionName).HasMaxLength(200).IsRequired();
            entity.Property(c => c.CompetitionScope).HasMaxLength(20).IsRequired();
            entity.Property(c => c.Venue).HasMaxLength(300).IsRequired();
            entity.Property(c => c.BrochurePath).HasMaxLength(500).IsRequired();
            entity.Property(c => c.BrochureOriginalName).HasMaxLength(260).IsRequired();
            entity.Property(c => c.BrochureContentType).HasMaxLength(100).IsRequired();
            entity.HasIndex(c => c.DistrictId);
            entity.HasIndex(c => c.CompetitionScope);
            entity.HasIndex(c => c.CreatedByVolunteerId);
            entity.HasIndex(c => new { c.Date, c.Time });

            entity.HasOne(c => c.District)
                .WithMany(d => d.Competitions)
                .HasForeignKey(c => c.DistrictId)
                .OnDelete(DeleteBehavior.Restrict)
                .IsRequired(false);

            entity.HasOne(c => c.CreatedByVolunteer)
                .WithMany(u => u.Competitions)
                .HasForeignKey(c => c.CreatedByVolunteerId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.ToTable(t => t.HasCheckConstraint(
                "CK_Competitions_Scope_District",
                "(CompetitionScope = 'State' AND DistrictId IS NULL) OR (CompetitionScope = 'District' AND DistrictId IS NOT NULL)"));
        });
    }
}
