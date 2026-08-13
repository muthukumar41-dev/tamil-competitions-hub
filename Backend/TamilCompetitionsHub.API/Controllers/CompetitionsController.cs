using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TamilCompetitionsHub.Business.Interfaces;
using TamilCompetitionsHub.Models.DTOs;
using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.API.Controllers;

[ApiController]
[Route("api/competitions")]
public class CompetitionsController : ControllerBase
{
    private readonly ICompetitionService _competitions;

    public CompetitionsController(ICompetitionService competitions) => _competitions = competitions;

    /// <summary>Public list — active/upcoming only. Optional scope=State|District and districtId.</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll([FromQuery] string? scope, [FromQuery] int? districtId)
    {
        var normalizedScope = NormalizeScope(scope);
        var data = WithAbsoluteUrls(await _competitions.GetPublicAsync(normalizedScope, districtId));
        return Ok(ApiResponse<List<CompetitionDto>>.Ok(data));
    }

    [HttpGet("district/{districtId:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetByDistrict(int districtId)
    {
        var data = WithAbsoluteUrls(await _competitions.GetPublicAsync(CompetitionScopes.District, districtId));
        return Ok(ApiResponse<List<CompetitionDto>>.Ok(data));
    }

    /// <summary>Admin list — includes finished competitions.</summary>
    [HttpGet("admin/all")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAdminAll([FromQuery] string? scope, [FromQuery] int? districtId)
    {
        var data = WithAbsoluteUrls(await _competitions.GetAdminAllAsync(NormalizeScope(scope), districtId));
        return Ok(ApiResponse<List<CompetitionDto>>.Ok(data));
    }

    [HttpGet("mine")]
    [Authorize(Roles = "Volunteer,Admin")]
    public async Task<IActionResult> GetMine()
    {
        var data = WithAbsoluteUrls(await _competitions.GetMineAsync(GetUserId()));
        return Ok(ApiResponse<List<CompetitionDto>>.Ok(data));
    }

    [HttpGet("stats/dashboard")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetDashboardStats()
    {
        var stats = await _competitions.GetDashboardStatsAsync();
        return Ok(ApiResponse<DashboardStatsDto>.Ok(stats));
    }

    [HttpGet("stats/volunteer")]
    [Authorize(Roles = "Volunteer")]
    public async Task<IActionResult> GetVolunteerStats()
    {
        var stats = await _competitions.GetVolunteerStatsAsync(GetUserId());
        return Ok(ApiResponse<DashboardStatsDto>.Ok(stats));
    }

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id)
    {
        var data = await _competitions.GetByIdAsync(id);
        if (data is null) return NotFound(ApiResponse<object>.Fail("Competition not found."));
        return Ok(ApiResponse<CompetitionDto>.Ok(WithAbsoluteUrl(data)));
    }

    [HttpPost]
    [Authorize(Roles = "Volunteer,Admin")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    public async Task<IActionResult> Create([FromForm] CreateCompetitionRequest request, IFormFile? brochure)
    {
        try
        {
            var created = await _competitions.CreateAsync(
                request,
                brochure,
                GetUserId(),
                GetRole(),
                GetDistrictId());
            return StatusCode(StatusCodes.Status201Created,
                ApiResponse<CompetitionDto>.Ok(WithAbsoluteUrl(created), "Competition created."));
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ApiResponse<object>.Fail(ex.Message));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<object>.Fail(ex.Message));
        }
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = "Volunteer,Admin")]
    [RequestSizeLimit(12 * 1024 * 1024)]
    public async Task<IActionResult> Update(int id, [FromForm] UpdateCompetitionRequest request, IFormFile? brochure)
    {
        try
        {
            var updated = await _competitions.UpdateAsync(id, request, brochure, GetUserId());
            return Ok(ApiResponse<CompetitionDto>.Ok(WithAbsoluteUrl(updated), "Competition updated."));
        }
        catch (KeyNotFoundException)
        {
            return NotFound(ApiResponse<object>.Fail("Competition not found."));
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
        catch (ArgumentException ex)
        {
            return BadRequest(ApiResponse<object>.Fail(ex.Message));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<object>.Fail(ex.Message));
        }
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = "Volunteer,Admin")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _competitions.DeleteAsync(id, GetUserId());
            return Ok(ApiResponse<object>.Ok(new { }, "Competition deleted."));
        }
        catch (KeyNotFoundException)
        {
            return NotFound(ApiResponse<object>.Fail("Competition not found."));
        }
        catch (UnauthorizedAccessException)
        {
            return Forbid();
        }
    }

    [HttpGet("{id:int}/brochure")]
    [AllowAnonymous]
    public async Task<IActionResult> ViewBrochure(int id)
    {
        var file = await _competitions.GetBrochureAsync(id);
        if (file is null) return NotFound(ApiResponse<object>.Fail("Brochure not found."));
        return File(file.Value.Stream, file.Value.ContentType);
    }

    [HttpGet("{id:int}/brochure/download")]
    [AllowAnonymous]
    public async Task<IActionResult> DownloadBrochure(int id)
    {
        var file = await _competitions.GetBrochureAsync(id);
        if (file is null) return NotFound(ApiResponse<object>.Fail("Brochure not found."));
        return File(file.Value.Stream, file.Value.ContentType, file.Value.FileName);
    }

    private static string? NormalizeScope(string? scope)
    {
        if (string.IsNullOrWhiteSpace(scope)) return null;
        if (scope.Equals("State", StringComparison.OrdinalIgnoreCase)
            || scope.Equals("state-level", StringComparison.OrdinalIgnoreCase)
            || scope.Equals("StateLevel", StringComparison.OrdinalIgnoreCase))
            return CompetitionScopes.State;
        if (scope.Equals("District", StringComparison.OrdinalIgnoreCase))
            return CompetitionScopes.District;
        return null;
    }

    private int GetUserId()
    {
        var raw = User.FindFirstValue("UserId")
            ?? User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? throw new UnauthorizedAccessException();
        return int.Parse(raw);
    }

    private string GetRole() =>
        User.FindFirstValue(ClaimTypes.Role)
        ?? User.FindFirstValue("Role")
        ?? throw new UnauthorizedAccessException();

    private int? GetDistrictId()
    {
        var raw = User.FindFirstValue("DistrictId");
        return int.TryParse(raw, out var id) ? id : null;
    }

    private string ApiBase => $"{Request.Scheme}://{Request.Host}";

    private List<CompetitionDto> WithAbsoluteUrls(List<CompetitionDto> items) =>
        items.Select(WithAbsoluteUrl).ToList();

    private CompetitionDto WithAbsoluteUrl(CompetitionDto item)
    {
        item.BrochureUrl = $"{ApiBase}/api/competitions/{item.CompetitionId}/brochure";
        item.BrochureDownloadUrl = $"{ApiBase}/api/competitions/{item.CompetitionId}/brochure/download";
        return item;
    }
}
