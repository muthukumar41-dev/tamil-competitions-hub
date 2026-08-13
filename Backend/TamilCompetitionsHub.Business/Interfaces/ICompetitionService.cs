using Microsoft.AspNetCore.Http;
using TamilCompetitionsHub.Models.DTOs;

namespace TamilCompetitionsHub.Business.Interfaces;

public interface ICompetitionService
{
    Task<List<CompetitionDto>> GetPublicAsync(string? scope = null, int? districtId = null);
    Task<List<CompetitionDto>> GetAdminAllAsync(string? scope = null, int? districtId = null);
    Task<CompetitionDto?> GetByIdAsync(int id);
    Task<List<CompetitionDto>> GetMineAsync(int userId);
    Task<CompetitionDto> CreateAsync(CreateCompetitionRequest request, IFormFile? brochure, int userId, string role, int? jwtDistrictId);
    Task<CompetitionDto> UpdateAsync(int id, UpdateCompetitionRequest request, IFormFile? brochure, int userId);
    Task DeleteAsync(int id, int userId);
    Task<(Stream Stream, string ContentType, string FileName)?> GetBrochureAsync(int id);
    Task<DashboardStatsDto> GetDashboardStatsAsync();
    Task<DashboardStatsDto> GetVolunteerStatsAsync(int volunteerId);
}
