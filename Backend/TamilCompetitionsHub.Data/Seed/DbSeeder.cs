using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using TamilCompetitionsHub.Data.Context;
using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Data.Seed;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db, IConfiguration? configuration = null)
    {
        await db.Database.MigrateAsync();

        await SeedDistrictsAsync(db);
        await SeedUsersAsync(db, configuration);
        await EnsureVolunteerSequenceAsync(db);
        await SeedCompetitionsAsync(db);
    }

    private static async Task SeedDistrictsAsync(AppDbContext db)
    {
        if (!await db.Districts.AnyAsync())
        {
            db.Districts.AddRange(DistrictSeed.Create());
            await db.SaveChangesAsync();
            return;
        }

        await EnsureDistrictTamilNamesAsync(db);
    }

    private static async Task EnsureDistrictTamilNamesAsync(AppDbContext db)
    {
        var map = DistrictSeed.AllDistricts.ToDictionary(d => d.En, d => d.Ta, StringComparer.OrdinalIgnoreCase);
        var districts = await db.Districts.ToListAsync();
        var changed = false;
        foreach (var d in districts)
        {
            if (string.IsNullOrWhiteSpace(d.NameEnglish) && !string.IsNullOrWhiteSpace(d.NameTamil))
                continue;

            // Support legacy renamed column values already in NameEnglish
            if (map.TryGetValue(d.NameEnglish, out var ta) && d.NameTamil != ta)
            {
                d.NameTamil = ta;
                changed = true;
            }
            else if (string.IsNullOrWhiteSpace(d.NameTamil))
            {
                d.NameTamil = d.NameEnglish;
                changed = true;
            }
        }

        if (changed)
            await db.SaveChangesAsync();
    }

    private static async Task<Dictionary<string, int>> DistrictMapAsync(AppDbContext db) =>
        await db.Districts.ToDictionaryAsync(
            d => d.NameEnglish,
            d => d.DistrictId,
            StringComparer.OrdinalIgnoreCase);

    private static async Task SeedUsersAsync(AppDbContext db, IConfiguration? configuration)
    {
        if (await db.Users.AnyAsync())
            return;

        var districts = await DistrictMapAsync(db);
        var password = configuration?["Seed:DefaultPassword"] ?? "Password@123";
        var hash = BCrypt.Net.BCrypt.HashPassword(password);
        var now = DateTime.UtcNow;

        db.Users.Add(new User
        {
            Username = "admin",
            PasswordHash = hash,
            Role = Roles.Admin,
            Name = "Administrator",
            Status = "Active",
            MustChangePassword = false,
            CreatedAt = now,
            UpdatedAt = now
        });

        User MakeVol(string username, string name, string code, string district, string status) =>
            new()
            {
                Username = username,
                PasswordHash = hash,
                Role = Roles.Volunteer,
                Name = name,
                VolunteerCode = code,
                DistrictId = districts[district],
                Status = status,
                MustChangePassword = false,
                CreatedAt = now,
                UpdatedAt = now
            };

        db.Users.AddRange(
            MakeVol("vol001", "Meena Sundaram", "VOL001", "Chennai", "Active"),
            MakeVol("vol002", "Rajan Pillai", "VOL002", "Madurai", "Active"),
            MakeVol("vol003", "Priya Manohar", "VOL003", "Coimbatore", "Active"),
            MakeVol("vol004", "Senthil Kumar", "VOL004", "Thanjavur", "Active"),
            MakeVol("vol005", "Kavitha Raj", "VOL005", "Salem", "Inactive"),
            MakeVol("vol006", "Arumugam V", "VOL006", "Tiruchirappalli", "Active"),
            MakeVol("vol007", "Deepa Nair", "VOL007", "Vellore", "Active")
        );

        await db.SaveChangesAsync();
    }

    private static async Task EnsureVolunteerSequenceAsync(AppDbContext db)
    {
        var existing = await db.IdSequences.FirstOrDefaultAsync(s => s.Name == "Volunteer");
        var codes = await db.Users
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

        if (existing is null)
        {
            db.IdSequences.Add(new IdSequence { Name = "Volunteer", LastValue = max });
            await db.SaveChangesAsync();
            return;
        }

        if (existing.LastValue < max)
        {
            existing.LastValue = max;
            await db.SaveChangesAsync();
        }
    }

    private static async Task SeedCompetitionsAsync(AppDbContext db)
    {
        if (await db.Competitions.AnyAsync())
            return;

        var users = await db.Users
            .Where(u => u.Role == Roles.Volunteer)
            .ToDictionaryAsync(u => u.VolunteerCode!);

        if (users.Count == 0)
            return;

        string[] required = ["VOL001", "VOL002", "VOL003", "VOL004", "VOL005", "VOL006", "VOL007"];
        if (required.Any(code => !users.ContainsKey(code)))
            return;

        var districts = await DistrictMapAsync(db);

        User Vol(string code) => users[code];

        const string brochure = "seed/placeholder.pdf";
        const string brochureName = "sample-brochure.pdf";
        const string brochureType = "application/pdf";
        var now = DateTime.UtcNow;

        Competition MakeDistrict(string name, string district, DateOnly date, TimeOnly time, string venue, string volCode) =>
            new()
            {
                CompetitionName = name,
                CompetitionScope = CompetitionScopes.District,
                DistrictId = districts[district],
                Date = date,
                Time = time,
                Venue = venue,
                BrochurePath = brochure,
                BrochureOriginalName = brochureName,
                BrochureContentType = brochureType,
                CreatedByVolunteerId = Vol(volCode).UserId,
                CreatedAt = now,
                UpdatedAt = now
            };

        Competition MakeState(string name, DateOnly date, TimeOnly time, string venue, string volCode) =>
            new()
            {
                CompetitionName = name,
                CompetitionScope = CompetitionScopes.State,
                DistrictId = null,
                Date = date,
                Time = time,
                Venue = venue,
                BrochurePath = brochure,
                BrochureOriginalName = brochureName,
                BrochureContentType = brochureType,
                CreatedByVolunteerId = Vol(volCode).UserId,
                CreatedAt = now,
                UpdatedAt = now
            };

        db.Competitions.AddRange(
            MakeDistrict("Tamil Kavithai Pottu", "Chennai", new(2026, 8, 15), new(10, 0), "Kalaivanar Arangam, Chennai", "VOL001"),
            MakeDistrict("Siruvar Tamil Ezhuthu Pottu", "Madurai", new(2026, 8, 22), new(9, 30), "Town Hall, Madurai", "VOL002"),
            MakeDistrict("Tamil Nataka Vizha", "Coimbatore", new(2026, 9, 5), new(18, 0), "CODISSIA Trade Fair, Coimbatore", "VOL003"),
            MakeDistrict("Thirukural Manavargal Pottu", "Thanjavur", new(2026, 9, 12), new(10, 0), "Rajah Serfoji Govt College, Thanjavur", "VOL004"),
            MakeDistrict("Tamil Padal Pottu", "Salem", new(2026, 9, 20), new(11, 0), "Municipal Auditorium, Salem", "VOL005"),
            MakeDistrict("Nattu Saral Storytelling Competition", "Tiruchirappalli", new(2026, 10, 2), new(9, 0), "Bharathidasan University Campus", "VOL006"),
            MakeDistrict("Ilakkanam Arivu Pottu", "Vellore", new(2026, 10, 10), new(10, 30), "VIT University, Vellore", "VOL007"),
            MakeDistrict("Tamil Kolam Competition", "Erode", new(2026, 10, 18), new(7, 0), "Government Arts College, Erode", "VOL007"),
            MakeState("Tamil Nadu State Pattimandram", new(2026, 11, 5), new(16, 0), "Chennai Trade Centre", "VOL001"),
            // Finished sample (past) — remains in DB for admin, hidden from public home
            MakeDistrict("Finished Demo Competition", "Madurai", new(2025, 1, 10), new(10, 0), "Old Town Hall, Madurai", "VOL002")
        );

        await db.SaveChangesAsync();
    }
}
