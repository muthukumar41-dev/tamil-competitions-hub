using TamilCompetitionsHub.Models.DTOs;

namespace TamilCompetitionsHub.Business.Interfaces;

public interface IDistrictService
{
    Task<List<DistrictDto>> GetAllAsync();
}
