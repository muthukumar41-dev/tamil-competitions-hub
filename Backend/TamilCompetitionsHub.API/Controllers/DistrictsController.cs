using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TamilCompetitionsHub.Business.Interfaces;
using TamilCompetitionsHub.Models.DTOs;

namespace TamilCompetitionsHub.API.Controllers;

[ApiController]
[Route("api/districts")]
public class DistrictsController : ControllerBase
{
    private readonly IDistrictService _districts;

    public DistrictsController(IDistrictService districts) => _districts = districts;

    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll()
    {
        var data = await _districts.GetAllAsync();
        return Ok(ApiResponse<List<DistrictDto>>.Ok(data));
    }
}
