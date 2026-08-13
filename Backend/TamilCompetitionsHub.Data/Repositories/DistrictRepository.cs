using Microsoft.EntityFrameworkCore;
using TamilCompetitionsHub.Data.Context;
using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Data.Repositories;

public class DistrictRepository : IDistrictRepository
{
    private readonly AppDbContext _db;

    public DistrictRepository(AppDbContext db) => _db = db;

    public Task<List<District>> GetAllAsync() =>
        _db.Districts.OrderBy(d => d.NameEnglish).ToListAsync();

    public Task<District?> GetByIdAsync(int id) =>
        _db.Districts.FirstOrDefaultAsync(d => d.DistrictId == id);

    public Task<int> CountAsync() => _db.Districts.CountAsync();
}
