using TamilCompetitionsHub.Models.DTOs;

namespace TamilCompetitionsHub.Business.Interfaces;

public interface IAuthService
{
    Task<LoginResponse?> LoginAsync(LoginRequest request);
    Task ChangePasswordAsync(int userId, ChangePasswordRequest request);
    Task<LoginResponse> ChangePasswordAndReloginAsync(int userId, ChangePasswordRequest request);
}
