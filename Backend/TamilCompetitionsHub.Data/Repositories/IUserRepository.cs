using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Data.Repositories;

public interface IUserRepository
{
    Task<User?> GetByIdAsync(int userId);
    Task<User?> GetByUsernameAsync(string username);
    Task<User?> GetByVolunteerCodeAsync(string code);
    Task<List<User>> GetVolunteersAsync();
    Task<int> CountActiveVolunteersAsync();
    Task<int> AllocateNextVolunteerSequenceAsync();
    Task AddAsync(User user);
    Task UpdateAsync(User user);
    Task DeleteAsync(User user);
    Task<bool> UsernameExistsAsync(string username, int? excludeUserId = null);
    Task SaveChangesAsync();
}
