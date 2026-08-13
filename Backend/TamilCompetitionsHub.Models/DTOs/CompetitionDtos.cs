namespace TamilCompetitionsHub.Models.DTOs;

public class CompetitionDto
{
    public int CompetitionId { get; set; }
    public string CompetitionName { get; set; } = string.Empty;
    public string CompetitionScope { get; set; } = string.Empty;
    public int? DistrictId { get; set; }
    public string DistrictName { get; set; } = string.Empty;
    public string DistrictNameEnglish { get; set; } = string.Empty;
    public string DistrictNameTamil { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string Time { get; set; } = string.Empty;
    public string Venue { get; set; } = string.Empty;
    public string? BrochureUrl { get; set; }
    public string? BrochureDownloadUrl { get; set; }
    public string? BrochureOriginalName { get; set; }
    public string? BrochureType { get; set; }
    public string? BrochureContentType { get; set; }
    public int CreatedByVolunteerId { get; set; }
    public string CreatedByVolunteerName { get; set; } = string.Empty;
    public string? CreatedByVolunteerCode { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }
}

public class CreateCompetitionRequest
{
    public string CompetitionName { get; set; } = string.Empty;
    /// <summary>District or State</summary>
    public string CompetitionScope { get; set; } = "District";
    public string Date { get; set; } = string.Empty;
    public string Time { get; set; } = string.Empty;
    public string Venue { get; set; } = string.Empty;
}

public class UpdateCompetitionRequest
{
    public string CompetitionName { get; set; } = string.Empty;
    public string Date { get; set; } = string.Empty;
    public string Time { get; set; } = string.Empty;
    public string Venue { get; set; } = string.Empty;
}

public class DashboardStatsDto
{
    public int TotalCompetitions { get; set; }
    public int TotalVolunteers { get; set; }
    public int TotalDistricts { get; set; }
    public int UpcomingCompetitions { get; set; }
}
