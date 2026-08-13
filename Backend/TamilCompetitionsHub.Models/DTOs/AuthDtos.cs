namespace TamilCompetitionsHub.Models.DTOs;

public class LoginRequest
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public int UserId { get; set; }
    public int? VolunteerId { get; set; }
    public string? VolunteerCode { get; set; }
    public int? DistrictId { get; set; }
    public string? DistrictName { get; set; }
    public string? DistrictNameEnglish { get; set; }
    public string? DistrictNameTamil { get; set; }
    public bool MustChangePassword { get; set; }
}

public class ChangePasswordRequest
{
    public string NewPassword { get; set; } = string.Empty;
    public string ConfirmPassword { get; set; } = string.Empty;
}
