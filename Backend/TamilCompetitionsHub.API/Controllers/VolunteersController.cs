using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TamilCompetitionsHub.Business.Interfaces;
using TamilCompetitionsHub.Models.DTOs;

namespace TamilCompetitionsHub.API.Controllers;

[ApiController]
[Route("api/volunteers")]
[Authorize(Roles = "Admin")]
public class VolunteersController : ControllerBase
{
    private readonly IVolunteerService _volunteers;

    public VolunteersController(IVolunteerService volunteers) => _volunteers = volunteers;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var data = await _volunteers.GetAllAsync();
        return Ok(ApiResponse<List<VolunteerDto>>.Ok(data));
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var data = await _volunteers.GetByIdAsync(id);
        if (data is null)
            return NotFound(ApiResponse<object>.Fail("Volunteer not found."));
        return Ok(ApiResponse<VolunteerDto>.Ok(data));
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateVolunteerRequest request)
    {
        try
        {
            var created = await _volunteers.CreateAsync(request);
            return StatusCode(StatusCodes.Status201Created,
                ApiResponse<CreateVolunteerResultDto>.Ok(created, "Volunteer created successfully."));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<object>.Fail(ex.Message));
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateVolunteerRequest request)
    {
        try
        {
            var updated = await _volunteers.UpdateAsync(id, request);
            return Ok(ApiResponse<VolunteerDto>.Ok(updated, "Volunteer updated."));
        }
        catch (KeyNotFoundException)
        {
            return NotFound(ApiResponse<object>.Fail("Volunteer not found."));
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(ApiResponse<object>.Fail(ex.Message));
        }
    }

    [HttpPost("{id:int}/reset-password")]
    public async Task<IActionResult> ResetPassword(int id)
    {
        try
        {
            var result = await _volunteers.ResetPasswordAsync(id);
            return Ok(ApiResponse<ResetPasswordResultDto>.Ok(result, "Password reset successfully."));
        }
        catch (KeyNotFoundException)
        {
            return NotFound(ApiResponse<object>.Fail("Volunteer not found."));
        }
    }

    [HttpPut("{id:int}/activate")]
    public async Task<IActionResult> Activate(int id)
    {
        try
        {
            var updated = await _volunteers.SetActiveAsync(id, true);
            return Ok(ApiResponse<VolunteerDto>.Ok(updated, "Volunteer activated."));
        }
        catch (KeyNotFoundException)
        {
            return NotFound(ApiResponse<object>.Fail("Volunteer not found."));
        }
    }

    [HttpPut("{id:int}/deactivate")]
    public async Task<IActionResult> Deactivate(int id)
    {
        try
        {
            var updated = await _volunteers.SetActiveAsync(id, false);
            return Ok(ApiResponse<VolunteerDto>.Ok(updated, "Volunteer deactivated."));
        }
        catch (KeyNotFoundException)
        {
            return NotFound(ApiResponse<object>.Fail("Volunteer not found."));
        }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        try
        {
            await _volunteers.DeleteAsync(id);
            return Ok(ApiResponse<object>.Ok(new { }, "Volunteer deactivated."));
        }
        catch (KeyNotFoundException)
        {
            return NotFound(ApiResponse<object>.Fail("Volunteer not found."));
        }
    }
}
