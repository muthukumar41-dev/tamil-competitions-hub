using TamilCompetitionsHub.Business.Interfaces;
using TamilCompetitionsHub.Business.Security;
using TamilCompetitionsHub.Data.Repositories;
using TamilCompetitionsHub.Models.DTOs;
using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Business.Services;

public class VolunteerService : IVolunteerService
{
    private readonly IUserRepository _users;
    private readonly IDistrictRepository _districts;

    public VolunteerService(
        IUserRepository users,
        IDistrictRepository districts)
    {
        _users = users;
        _districts = districts;
    }

    public async Task<List<VolunteerDto>> GetAllAsync()
    {
        var list = await _users.GetVolunteersAsync();
        return list.Select(Map).ToList();
    }

    public async Task<VolunteerDto?> GetByIdAsync(int id)
    {
        var user = await _users.GetByIdAsync(id);
        if (user is null || user.Role != Roles.Volunteer)
            return null;
        return Map(user);
    }

    public async Task<CreateVolunteerResultDto> CreateAsync(CreateVolunteerRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            throw new InvalidOperationException("Volunteer name is required.");

        var district = await _districts.GetByIdAsync(request.DistrictId)
            ?? throw new InvalidOperationException("Invalid district.");

        string volunteerId;
        string username;
        try
        {
            var sequence = await _users.AllocateNextVolunteerSequenceAsync();
            volunteerId = PasswordHelper.FormatVolunteerId(sequence);
            username = PasswordHelper.UsernameFromVolunteerId(volunteerId);
        }
        catch
        {
            throw new InvalidOperationException("Username generation failed. Please try again.");
        }

        if (await _users.UsernameExistsAsync(username))
            throw new InvalidOperationException("Username generation failed. Please try again.");

        if (await _users.GetByVolunteerCodeAsync(volunteerId) is not null)
            throw new InvalidOperationException("Unable to create volunteer.");

        var temporaryPassword = PasswordHelper.GenerateTemporaryPassword();
        var now = DateTime.UtcNow;

        var user = new User
        {
            Name = request.Name.Trim(),
            Username = username,
            PasswordHash = PasswordHelper.Hash(temporaryPassword),
            Role = Roles.Volunteer,
            VolunteerCode = volunteerId,
            DistrictId = district.DistrictId,
            Status = "Active",
            MustChangePassword = true,
            CreatedAt = now,
            UpdatedAt = now
        };

        try
        {
            await _users.AddAsync(user);
            await _users.SaveChangesAsync();
        }
        catch
        {
            throw new InvalidOperationException("Unable to create volunteer.");
        }

        var created = await _users.GetByIdAsync(user.UserId)
            ?? throw new InvalidOperationException("Unable to create volunteer.");

        return new CreateVolunteerResultDto
        {
            UserId = created.UserId,
            VolunteerId = volunteerId,
            Username = username,
            TemporaryPassword = temporaryPassword,
            MustChangePassword = true,
            Name = created.Name,
            DistrictName = created.District?.NameEnglish ?? district.NameEnglish,
            DistrictNameEnglish = created.District?.NameEnglish ?? district.NameEnglish,
            DistrictNameTamil = created.District?.NameTamil ?? district.NameTamil,
            Status = created.Status
        };
    }

    public async Task<VolunteerDto> UpdateAsync(int id, UpdateVolunteerRequest request)
    {
        var user = await _users.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Volunteer not found.");

        if (user.Role != Roles.Volunteer)
            throw new KeyNotFoundException("Volunteer not found.");

        if (string.IsNullOrWhiteSpace(request.Name))
            throw new InvalidOperationException("Volunteer name is required.");

        var district = await _districts.GetByIdAsync(request.DistrictId)
            ?? throw new InvalidOperationException("Invalid district.");

        if (request.Status is not ("Active" or "Inactive"))
            throw new InvalidOperationException("Status must be Active or Inactive.");

        user.Name = request.Name.Trim();
        user.DistrictId = district.DistrictId;
        user.Status = request.Status;
        user.UpdatedAt = DateTime.UtcNow;

        await _users.UpdateAsync(user);
        await _users.SaveChangesAsync();

        var updated = await _users.GetByIdAsync(id)
            ?? throw new InvalidOperationException("Failed to load updated volunteer.");
        return Map(updated);
    }

    public async Task<ResetPasswordResultDto> ResetPasswordAsync(int id)
    {
        var user = await _users.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Volunteer not found.");

        if (user.Role != Roles.Volunteer)
            throw new KeyNotFoundException("Volunteer not found.");

        var temporaryPassword = PasswordHelper.GenerateTemporaryPassword();
        user.PasswordHash = PasswordHelper.Hash(temporaryPassword);
        user.MustChangePassword = true;
        user.UpdatedAt = DateTime.UtcNow;

        await _users.UpdateAsync(user);
        await _users.SaveChangesAsync();

        return new ResetPasswordResultDto
        {
            VolunteerId = user.VolunteerCode ?? string.Empty,
            Username = user.Username,
            TemporaryPassword = temporaryPassword,
            MustChangePassword = true
        };
    }

    public async Task<VolunteerDto> SetActiveAsync(int id, bool isActive)
    {
        var user = await _users.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Volunteer not found.");

        if (user.Role != Roles.Volunteer)
            throw new KeyNotFoundException("Volunteer not found.");

        user.Status = isActive ? "Active" : "Inactive";
        user.UpdatedAt = DateTime.UtcNow;

        await _users.UpdateAsync(user);
        await _users.SaveChangesAsync();

        var updated = await _users.GetByIdAsync(id)
            ?? throw new InvalidOperationException("Failed to load updated volunteer.");
        return Map(updated);
    }

    public async Task DeleteAsync(int id)
    {
        var user = await _users.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Volunteer not found.");

        if (user.Role != Roles.Volunteer)
            throw new KeyNotFoundException("Volunteer not found.");

        // Never hard-delete: preserve Volunteer ID sequence and competition history.
        user.Status = "Inactive";
        user.UpdatedAt = DateTime.UtcNow;
        await _users.UpdateAsync(user);
        await _users.SaveChangesAsync();
    }

    private static VolunteerDto Map(User u) => new()
    {
        UserId = u.UserId,
        VolunteerCode = u.VolunteerCode,
        Name = u.Name,
        Username = u.Username,
        DistrictId = u.DistrictId,
        DistrictName = u.District?.NameEnglish,
        DistrictNameEnglish = u.District?.NameEnglish,
        DistrictNameTamil = u.District?.NameTamil,
        Status = u.Status,
        MustChangePassword = u.MustChangePassword,
        CreatedAt = u.CreatedAt,
        CompetitionCount = u.Competitions?.Count ?? 0
    };
}
