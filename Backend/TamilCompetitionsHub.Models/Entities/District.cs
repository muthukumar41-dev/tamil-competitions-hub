namespace TamilCompetitionsHub.Models.Entities;

public class District
{
    public int DistrictId { get; set; }
    public string NameEnglish { get; set; } = string.Empty;
    public string NameTamil { get; set; } = string.Empty;

    public ICollection<User> Volunteers { get; set; } = new List<User>();
    public ICollection<Competition> Competitions { get; set; } = new List<Competition>();
}
