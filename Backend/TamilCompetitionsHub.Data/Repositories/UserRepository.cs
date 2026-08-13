using Microsoft.EntityFrameworkCore;
using TamilCompetitionsHub.Data.Context;
using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Data.Repositories;

public class UserRepository : IUserRepository
{
    public const string VolunteerSequenceName = "Volunteer";

    private readonly AppDbContext _db;

    public UserRepository(AppDbContext db) => _db = db;

    public Task<User?> GetByIdAsync(int userId) =>
        _db.Users.Include(u => u.District).FirstOrDefaultAsync(u => u.UserId == userId);

    public Task<User?> GetByUsernameAsync(string username)
    {
        var normalized = username.Trim().ToLowerInvariant();
        return _db.Users.Include(u => u.District)
            .FirstOrDefaultAsync(u => u.Username.ToLower() == normalized);
    }

    public Task<User?> GetByVolunteerCodeAsync(string code) =>
        _db.Users.Include(u => u.District)
            .FirstOrDefaultAsync(u => u.VolunteerCode == code);

    public Task<List<User>> GetVolunteersAsync() =>
        _db.Users.Include(u => u.District)
            .Include(u => u.Competitions)
            .Where(u => u.Role == Roles.Volunteer)
            .OrderBy(u => u.VolunteerCode)
            .ToListAsync();

    public Task<int> CountActiveVolunteersAsync() =>
        _db.Users.CountAsync(u => u.Role == Roles.Volunteer && u.Status == "Active");

    public async Task<int> AllocateNextVolunteerSequenceAsync()
    {
        await using var tx = await _db.Database.BeginTransactionAsync();

        var seq = await _db.IdSequences
            .FromSqlInterpolated($"SELECT * FROM IdSequences WITH (UPDLOCK, ROWLOCK) WHERE [Name] = {VolunteerSequenceName}")
            .FirstOrDefaultAsync();

        if (seq is null)
        {
            var maxFromUsers = await GetMaxVolunteerNumberFromUsersAsync();
            seq = new IdSequence
            {
                Name = VolunteerSequenceName,
                LastValue = maxFromUsers
            };
            await _db.IdSequences.AddAsync(seq);
            await _db.SaveChangesAsync();
        }

        seq.LastValue += 1;
        await _db.SaveChangesAsync();
        await tx.CommitAsync();
        return seq.LastValue;
    }

    private async Task<int> GetMaxVolunteerNumberFromUsersAsync()
    {
        var codes = await _db.Users
            .Where(u => u.VolunteerCode != null)
            .Select(u => u.VolunteerCode!)
            .ToListAsync();

        var max = 0;
        foreach (var code in codes)
        {
            if (code.StartsWith("VOL", StringComparison.OrdinalIgnoreCase)
                && int.TryParse(code[3..], out var n)
                && n > max)
            {
                max = n;
            }
        }

        return max;
    }

    public async Task AddAsync(User user) => await _db.Users.AddAsync(user);

    public Task UpdateAsync(User user)
    {
        _db.Users.Update(user);
        return Task.CompletedTask;
    }

    public Task DeleteAsync(User user)
    {
        _db.Users.Remove(user);
        return Task.CompletedTask;
    }

    public Task<bool> UsernameExistsAsync(string username, int? excludeUserId = null)
    {
        var normalized = username.Trim().ToLowerInvariant();
        var q = _db.Users.Where(u => u.Username.ToLower() == normalized);
        if (excludeUserId.HasValue)
            q = q.Where(u => u.UserId != excludeUserId.Value);
        return q.AnyAsync();
    }

    public Task SaveChangesAsync() => _db.SaveChangesAsync();
}
