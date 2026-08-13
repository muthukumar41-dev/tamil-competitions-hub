namespace TamilCompetitionsHub.Models.Entities;

public class Competition
{
    public int CompetitionId { get; set; }
    public string CompetitionName { get; set; } = string.Empty;

    /// <summary>District or State</summary>
    public string CompetitionScope { get; set; } = CompetitionScopes.District;

    /// <summary>Null when CompetitionScope is State.</summary>
    public int? DistrictId { get; set; }

    public DateOnly Date { get; set; }
    public TimeOnly Time { get; set; }
    public string Venue { get; set; } = string.Empty;
    public string BrochurePath { get; set; } = string.Empty;
    public string BrochureOriginalName { get; set; } = string.Empty;
    public string BrochureContentType { get; set; } = string.Empty;
    public int CreatedByVolunteerId { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    public District? District { get; set; }
    public User CreatedByVolunteer { get; set; } = null!;
}
