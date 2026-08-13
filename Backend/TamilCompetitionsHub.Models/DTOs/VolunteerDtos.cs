namespace TamilCompetitionsHub.Models.DTOs;

public class VolunteerDto
{
    public int UserId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string? VolunteerCode { get; set; }
    public int? DistrictId { get; set; }
    public string? DistrictName { get; set; }
    public string? DistrictNameEnglish { get; set; }
    public string? DistrictNameTamil { get; set; }
    public string Status { get; set; } = string.Empty;
    public bool MustChangePassword { get; set; }
    public DateTime CreatedAt { get; set; }
    public int CompetitionCount { get; set; }
}

public class CreateVolunteerRequest
{
    public string Name { get; set; } = string.Empty;
    public int DistrictId { get; set; }
}

public class CreateVolunteerResultDto
{
    public int UserId { get; set; }
    public string VolunteerId { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string TemporaryPassword { get; set; } = string.Empty;
    public bool MustChangePassword { get; set; } = true;
    public string Name { get; set; } = string.Empty;
    public string? DistrictName { get; set; }
    public string? DistrictNameEnglish { get; set; }
    public string? DistrictNameTamil { get; set; }
    public string Status { get; set; } = "Active";
}

public class ResetPasswordResultDto
{
    public string VolunteerId { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string TemporaryPassword { get; set; } = string.Empty;
    public bool MustChangePassword { get; set; } = true;
}

public class UpdateVolunteerRequest
{
    public string Name { get; set; } = string.Empty;
    public int DistrictId { get; set; }
    public string Status { get; set; } = string.Empty;
}

public class ApiResponse<T>
{
    public bool Success { get; set; }
    public string? Message { get; set; }
    public T? Data { get; set; }

    public static ApiResponse<T> Ok(T data, string? message = null) =>
        new() { Success = true, Data = data, Message = message };

    public static ApiResponse<T> Fail(string message) =>
        new() { Success = false, Message = message };
}
