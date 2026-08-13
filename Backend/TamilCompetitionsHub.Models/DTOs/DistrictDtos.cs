namespace TamilCompetitionsHub.Models.DTOs;

public class DistrictDto
{
    public int DistrictId { get; set; }
    public string NameEnglish { get; set; } = string.Empty;
    public string NameTamil { get; set; } = string.Empty;
    /// <summary>Backward-compatible English display name.</summary>
    public string DistrictName { get; set; } = string.Empty;
}
