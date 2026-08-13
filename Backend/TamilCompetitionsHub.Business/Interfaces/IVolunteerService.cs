using TamilCompetitionsHub.Models.DTOs;

namespace TamilCompetitionsHub.Business.Interfaces;

public interface IVolunteerService
{
    Task<List<VolunteerDto>> GetAllAsync();
    Task<VolunteerDto?> GetByIdAsync(int id);
    Task<CreateVolunteerResultDto> CreateAsync(CreateVolunteerRequest request);
    Task<VolunteerDto> UpdateAsync(int id, UpdateVolunteerRequest request);
    Task<ResetPasswordResultDto> ResetPasswordAsync(int id);
    Task<VolunteerDto> SetActiveAsync(int id, bool isActive);
    Task DeleteAsync(int id);
}
