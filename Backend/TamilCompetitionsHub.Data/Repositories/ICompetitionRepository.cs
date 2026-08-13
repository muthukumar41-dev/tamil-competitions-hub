using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Data.Repositories;

public interface ICompetitionRepository
{
    Task<Competition?> GetByIdAsync(int id);
    Task<List<Competition>> GetPublicAsync(string? scope = null, int? districtId = null);
    Task<List<Competition>> GetAllForAdminAsync(string? scope = null, int? districtId = null);
    Task<List<Competition>> GetByVolunteerAsync(int volunteerId);
    Task<int> CountAsync();
    Task<int> CountUpcomingAsync();
    Task AddAsync(Competition competition);
    Task UpdateAsync(Competition competition);
    Task DeleteAsync(Competition competition);
    Task SaveChangesAsync();
}
