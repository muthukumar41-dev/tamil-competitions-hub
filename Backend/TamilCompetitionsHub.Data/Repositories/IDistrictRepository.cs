using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Data.Repositories;

public interface IDistrictRepository
{
    Task<List<District>> GetAllAsync();
    Task<District?> GetByIdAsync(int id);
    Task<int> CountAsync();
}
