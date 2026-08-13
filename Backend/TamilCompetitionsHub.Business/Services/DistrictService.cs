using TamilCompetitionsHub.Business.Interfaces;
using TamilCompetitionsHub.Data.Repositories;
using TamilCompetitionsHub.Models.DTOs;

namespace TamilCompetitionsHub.Business.Services;

public class DistrictService : IDistrictService
{
    private readonly IDistrictRepository _districts;

    public DistrictService(IDistrictRepository districts) => _districts = districts;

    public async Task<List<DistrictDto>> GetAllAsync()
    {
        var list = await _districts.GetAllAsync();
        return list.Select(d => new DistrictDto
        {
            DistrictId = d.DistrictId,
            NameEnglish = d.NameEnglish,
            NameTamil = d.NameTamil,
            DistrictName = d.NameEnglish
        }).ToList();
    }
}
