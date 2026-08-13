using System.Globalization;
using Microsoft.AspNetCore.Http;
using TamilCompetitionsHub.Business.Interfaces;
using TamilCompetitionsHub.Data.Repositories;
using TamilCompetitionsHub.Models.DTOs;
using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Business.Services;

public class CompetitionService : ICompetitionService
{
    private readonly ICompetitionRepository _competitions;
    private readonly IUserRepository _users;
    private readonly IDistrictRepository _districts;
    private readonly IFileStorageService _files;

    public CompetitionService(
        ICompetitionRepository competitions,
        IUserRepository users,
        IDistrictRepository districts,
        IFileStorageService files)
    {
        _competitions = competitions;
        _users = users;
        _districts = districts;
        _files = files;
    }

    public async Task<List<CompetitionDto>> GetPublicAsync(string? scope = null, int? districtId = null)
    {
        var list = await _competitions.GetPublicAsync(scope, districtId);
        return list.Select(MapDto).ToList();
    }

    public async Task<List<CompetitionDto>> GetAdminAllAsync(string? scope = null, int? districtId = null)
    {
        var list = await _competitions.GetAllForAdminAsync(scope, districtId);
        return list.Select(MapDto).ToList();
    }

    public async Task<CompetitionDto?> GetByIdAsync(int id)
    {
        var c = await _competitions.GetByIdAsync(id);
        return c is null ? null : MapDto(c);
    }

    public async Task<List<CompetitionDto>> GetMineAsync(int userId)
    {
        var list = await _competitions.GetByVolunteerAsync(userId);
        return list.Select(MapDto).ToList();
    }

    public async Task<CompetitionDto> CreateAsync(
        CreateCompetitionRequest request,
        IFormFile? brochure,
        int userId,
        string role,
        int? jwtDistrictId)
    {
        ValidateRequest(request.CompetitionName, request.Date, request.Time, request.Venue);

        var scope = (request.CompetitionScope ?? CompetitionScopes.District).Trim();
        if (!CompetitionScopes.IsValid(scope))
            throw new InvalidOperationException("Competition scope must be District or State.");

        var user = await _users.GetByIdAsync(userId)
            ?? throw new InvalidOperationException("User not found.");

        if (user.Status != "Active")
            throw new UnauthorizedAccessException("Inactive users cannot create competitions.");

        int? districtId = null;

        if (scope == CompetitionScopes.State)
        {
            // Any active volunteer or admin may create state-level competitions.
            if (role is not (Roles.Volunteer or Roles.Admin))
                throw new UnauthorizedAccessException("Not allowed to create state-level competitions.");
            districtId = null;
        }
        else
        {
            // District competitions: volunteers only, forced to their JWT/district assignment.
            if (role != Roles.Volunteer)
                throw new UnauthorizedAccessException("Only volunteers can create district competitions.");

            if (!jwtDistrictId.HasValue || jwtDistrictId.Value <= 0)
                throw new UnauthorizedAccessException("District claim missing.");

            if (user.DistrictId != jwtDistrictId.Value)
                throw new UnauthorizedAccessException("District mismatch.");

            var district = await _districts.GetByIdAsync(jwtDistrictId.Value)
                ?? throw new InvalidOperationException("District not found.");
            districtId = district.DistrictId;
        }

        if (brochure is null || brochure.Length <= 0)
            throw new InvalidOperationException("Please upload a valid PDF or image file.");

        var saved = await _files.SaveBrochureAsync(brochure);
        var date = ParseDate(request.Date);
        var time = ParseTime(request.Time);
        var now = DateTime.UtcNow;

        var entity = new Competition
        {
            CompetitionName = request.CompetitionName.Trim(),
            CompetitionScope = scope,
            DistrictId = districtId,
            Date = date,
            Time = time,
            Venue = request.Venue.Trim(),
            BrochurePath = saved.RelativePath,
            BrochureOriginalName = saved.OriginalName,
            BrochureContentType = saved.ContentType,
            CreatedByVolunteerId = userId,
            CreatedAt = now,
            UpdatedAt = now
        };

        await _competitions.AddAsync(entity);
        await _competitions.SaveChangesAsync();

        var created = await _competitions.GetByIdAsync(entity.CompetitionId)
            ?? throw new InvalidOperationException("Failed to load created competition.");
        return MapDto(created);
    }

    public async Task<CompetitionDto> UpdateAsync(
        int id,
        UpdateCompetitionRequest request,
        IFormFile? brochure,
        int userId)
    {
        ValidateRequest(request.CompetitionName, request.Date, request.Time, request.Venue);
        var date = ParseDate(request.Date);
        var time = ParseTime(request.Time);

        var entity = await _competitions.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Competition not found.");

        if (entity.CreatedByVolunteerId != userId)
            throw new UnauthorizedAccessException("You can only update your own competitions.");

        entity.CompetitionName = request.CompetitionName.Trim();
        entity.Date = date;
        entity.Time = time;
        entity.Venue = request.Venue.Trim();
        entity.UpdatedAt = DateTime.UtcNow;

        if (brochure is not null && brochure.Length > 0)
        {
            var oldPath = entity.BrochurePath;
            var saved = await _files.SaveBrochureAsync(brochure);
            entity.BrochurePath = saved.RelativePath;
            entity.BrochureOriginalName = saved.OriginalName;
            entity.BrochureContentType = saved.ContentType;
            _files.DeleteIfExists(oldPath);
        }

        await _competitions.UpdateAsync(entity);
        await _competitions.SaveChangesAsync();

        var updated = await _competitions.GetByIdAsync(id)
            ?? throw new InvalidOperationException("Failed to load updated competition.");
        return MapDto(updated);
    }

    public async Task DeleteAsync(int id, int userId)
    {
        var entity = await _competitions.GetByIdAsync(id)
            ?? throw new KeyNotFoundException("Competition not found.");

        if (entity.CreatedByVolunteerId != userId)
            throw new UnauthorizedAccessException("You can only delete your own competitions.");

        _files.DeleteIfExists(entity.BrochurePath);
        await _competitions.DeleteAsync(entity);
        await _competitions.SaveChangesAsync();
    }

    public async Task<(Stream Stream, string ContentType, string FileName)?> GetBrochureAsync(int id)
    {
        var entity = await _competitions.GetByIdAsync(id);
        if (entity is null || string.IsNullOrWhiteSpace(entity.BrochurePath))
            return null;

        var opened = _files.OpenRead(entity.BrochurePath, entity.BrochureContentType);
        if (opened is null)
            return null;

        var fileName = entity.BrochureOriginalName ?? Path.GetFileName(entity.BrochurePath);
        return (opened.Value.Stream, opened.Value.ContentType, fileName);
    }

    public async Task<DashboardStatsDto> GetDashboardStatsAsync()
    {
        return new DashboardStatsDto
        {
            TotalCompetitions = await _competitions.CountAsync(),
            TotalVolunteers = await _users.CountActiveVolunteersAsync(),
            TotalDistricts = await _districts.CountAsync(),
            UpcomingCompetitions = await _competitions.CountUpcomingAsync()
        };
    }

    public async Task<DashboardStatsDto> GetVolunteerStatsAsync(int volunteerId)
    {
        var mine = await _competitions.GetByVolunteerAsync(volunteerId);
        return new DashboardStatsDto
        {
            TotalCompetitions = mine.Count,
            TotalVolunteers = 0,
            TotalDistricts = mine
                .Where(c => c.DistrictId.HasValue)
                .Select(c => c.DistrictId!.Value)
                .Distinct()
                .Count(),
            UpcomingCompetitions = await _competitions.CountUpcomingAsync()
        };
    }

    private static CompetitionDto MapDto(Competition c)
    {
        string? brochureType = null;
        if (!string.IsNullOrWhiteSpace(c.BrochureContentType))
        {
            brochureType = c.BrochureContentType.StartsWith("image/", StringComparison.OrdinalIgnoreCase)
                ? "image"
                : "pdf";
        }
        else if (!string.IsNullOrWhiteSpace(c.BrochurePath))
        {
            var ext = Path.GetExtension(c.BrochurePath).ToLowerInvariant();
            brochureType = ext is ".jpg" or ".jpeg" or ".png" ? "image" : "pdf";
        }

        var scope = string.IsNullOrWhiteSpace(c.CompetitionScope)
            ? CompetitionScopes.District
            : c.CompetitionScope;

        return new CompetitionDto
        {
            CompetitionId = c.CompetitionId,
            CompetitionName = c.CompetitionName,
            CompetitionScope = scope,
            DistrictId = c.DistrictId,
            DistrictName = scope == CompetitionScopes.State
                ? string.Empty
                : (c.District?.NameEnglish ?? string.Empty),
            DistrictNameEnglish = scope == CompetitionScopes.State
                ? string.Empty
                : (c.District?.NameEnglish ?? string.Empty),
            DistrictNameTamil = scope == CompetitionScopes.State
                ? string.Empty
                : (c.District?.NameTamil ?? string.Empty),
            Date = c.Date.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),
            Time = FormatTime(c.Time),
            Venue = c.Venue,
            BrochureUrl = string.IsNullOrWhiteSpace(c.BrochurePath)
                ? null
                : $"/api/competitions/{c.CompetitionId}/brochure",
            BrochureDownloadUrl = string.IsNullOrWhiteSpace(c.BrochurePath)
                ? null
                : $"/api/competitions/{c.CompetitionId}/brochure/download",
            BrochureOriginalName = c.BrochureOriginalName,
            BrochureType = brochureType,
            CreatedByVolunteerId = c.CreatedByVolunteerId,
            CreatedByVolunteerName = c.CreatedByVolunteer?.Name ?? string.Empty,
            CreatedByVolunteerCode = c.CreatedByVolunteer?.VolunteerCode,
            CreatedAt = c.CreatedAt,
            UpdatedAt = c.UpdatedAt
        };
    }

    private static string FormatTime(TimeOnly time) =>
        time.ToString("h:mm tt", CultureInfo.InvariantCulture);

    private static void ValidateRequest(string name, string date, string time, string venue)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new ArgumentException("Competition name is required.");
        if (string.IsNullOrWhiteSpace(date))
            throw new ArgumentException("Date is required.");
        if (string.IsNullOrWhiteSpace(time))
            throw new ArgumentException("Time is required.");
        if (string.IsNullOrWhiteSpace(venue))
            throw new ArgumentException("Venue is required.");
    }

    private static DateOnly ParseDate(string date)
    {
        if (DateOnly.TryParseExact(date.Trim(), "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d))
            return d;
        if (DateOnly.TryParse(date.Trim(), CultureInfo.InvariantCulture, DateTimeStyles.None, out d))
            return d;
        throw new ArgumentException("Invalid date. Use yyyy-MM-dd.");
    }

    private static TimeOnly ParseTime(string time)
    {
        var t = time.Trim();
        string[] formats = ["h:mm tt", "hh:mm tt", "H:mm", "HH:mm", "h:mmtt", "hh:mmtt"];
        if (TimeOnly.TryParseExact(t, formats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var parsed))
            return parsed;
        if (TimeOnly.TryParse(t, CultureInfo.InvariantCulture, DateTimeStyles.None, out parsed))
            return parsed;
        throw new ArgumentException("Invalid time. Use formats like 10:00 AM.");
    }
}
