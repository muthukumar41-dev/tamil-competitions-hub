namespace TamilCompetitionsHub.Models.Entities;

public class User
{
    public int UserId { get; set; }
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty; // Admin | Volunteer
    public string? VolunteerCode { get; set; }
    public int? DistrictId { get; set; }
    public string Status { get; set; } = "Active"; // Active | Inactive
    public bool MustChangePassword { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public District? District { get; set; }
    public ICollection<Competition> Competitions { get; set; } = new List<Competition>();
}
