using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TamilCompetitionsHub.Business.Interfaces;
using TamilCompetitionsHub.Models.DTOs;

namespace TamilCompetitionsHub.API.Controllers;

[ApiController]
[Route("api/dashboard")]
public class DashboardController : ControllerBase
{
    private readonly ICompetitionService _competitions;

    public DashboardController(ICompetitionService competitions) => _competitions = competitions;

    [HttpGet("stats")]
    [AllowAnonymous]
    public async Task<IActionResult> GetStats()
    {
        var data = await _competitions.GetDashboardStatsAsync();
        return Ok(ApiResponse<DashboardStatsDto>.Ok(data));
    }
}
