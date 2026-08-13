using Microsoft.EntityFrameworkCore;
using TamilCompetitionsHub.Data.Context;
using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Data.Repositories;

public class CompetitionRepository : ICompetitionRepository
{
    private readonly AppDbContext _db;

    public CompetitionRepository(AppDbContext db) => _db = db;

    private IQueryable<Competition> Query() =>
        _db.Competitions
            .Include(c => c.District)
            .Include(c => c.CreatedByVolunteer)
            .AsQueryable();

    public Task<Competition?> GetByIdAsync(int id) =>
        Query().FirstOrDefaultAsync(c => c.CompetitionId == id);

    public Task<List<Competition>> GetPublicAsync(string? scope = null, int? districtId = null)
    {
        var now = IndiaNow();
        var nowDate = DateOnly.FromDateTime(now);
        var nowTime = TimeOnly.FromDateTime(now);

        var q = Query().Where(c =>
            c.Date > nowDate || (c.Date == nowDate && c.Time > nowTime));

        q = ApplyScopeFilter(q, scope, districtId);
        return q.OrderBy(c => c.Date).ThenBy(c => c.Time).ToListAsync();
    }

    public Task<List<Competition>> GetAllForAdminAsync(string? scope = null, int? districtId = null)
    {
        var q = ApplyScopeFilter(Query(), scope, districtId);
        return q.OrderByDescending(c => c.Date).ThenByDescending(c => c.Time).ToListAsync();
    }

    public Task<List<Competition>> GetByVolunteerAsync(int volunteerId) =>
        Query().Where(c => c.CreatedByVolunteerId == volunteerId)
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();

    public Task<int> CountAsync() => _db.Competitions.CountAsync();

    public Task<int> CountUpcomingAsync()
    {
        var now = IndiaNow();
        var nowDate = DateOnly.FromDateTime(now);
        var nowTime = TimeOnly.FromDateTime(now);
        return _db.Competitions.CountAsync(c =>
            c.Date > nowDate || (c.Date == nowDate && c.Time > nowTime));
    }

    public async Task AddAsync(Competition competition) =>
        await _db.Competitions.AddAsync(competition);

    public Task UpdateAsync(Competition competition)
    {
        _db.Competitions.Update(competition);
        return Task.CompletedTask;
    }

    public Task DeleteAsync(Competition competition)
    {
        _db.Competitions.Remove(competition);
        return Task.CompletedTask;
    }

    public Task SaveChangesAsync() => _db.SaveChangesAsync();

    private static IQueryable<Competition> ApplyScopeFilter(
        IQueryable<Competition> q,
        string? scope,
        int? districtId)
    {
        if (string.Equals(scope, CompetitionScopes.State, StringComparison.OrdinalIgnoreCase))
            return q.Where(c => c.CompetitionScope == CompetitionScopes.State);

        if (districtId.HasValue)
            return q.Where(c =>
                c.CompetitionScope == CompetitionScopes.District &&
                c.DistrictId == districtId.Value);

        return q;
    }

    private static DateTime IndiaNow()
    {
        try
        {
            var tz = TimeZoneInfo.FindSystemTimeZoneById("India Standard Time");
            return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, tz);
        }
        catch (TimeZoneNotFoundException)
        {
            var tz = TimeZoneInfo.FindSystemTimeZoneById("Asia/Kolkata");
            return TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, tz);
        }
    }
}
