using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using TamilCompetitionsHub.Business.Interfaces;
using TamilCompetitionsHub.Business.Options;
using TamilCompetitionsHub.Business.Security;
using TamilCompetitionsHub.Data.Repositories;
using TamilCompetitionsHub.Models.DTOs;
using TamilCompetitionsHub.Models.Entities;

namespace TamilCompetitionsHub.Business.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _users;
    private readonly JwtSettings _jwt;

    public AuthService(IUserRepository users, IOptions<JwtSettings> jwt)
    {
        _users = users;
        _jwt = jwt.Value;
    }

    public async Task<LoginResponse?> LoginAsync(LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Username) || string.IsNullOrWhiteSpace(request.Password))
            return null;

        var username = request.Username.Trim().ToLowerInvariant();
        var user = await _users.GetByUsernameAsync(username);
        if (user is null)
            return null;

        if (!PasswordHelper.Verify(request.Password, user.PasswordHash))
            return null;

        if (user.Status != "Active")
            throw new InvalidOperationException("Your account is inactive. Please contact the administrator.");

        return new LoginResponse
        {
            Token = GenerateToken(user),
            Role = user.Role,
            Name = user.Name,
            Username = user.Username,
            UserId = user.UserId,
            VolunteerId = user.Role == Roles.Volunteer ? user.UserId : null,
            VolunteerCode = user.VolunteerCode,
            DistrictId = user.DistrictId,
            DistrictName = user.District?.NameEnglish,
            DistrictNameEnglish = user.District?.NameEnglish,
            DistrictNameTamil = user.District?.NameTamil,
            MustChangePassword = user.MustChangePassword
        };
    }

    public async Task ChangePasswordAsync(int userId, ChangePasswordRequest request)
    {
        var user = await _users.GetByIdAsync(userId)
            ?? throw new InvalidOperationException("Unable to change password.");

        if (string.IsNullOrWhiteSpace(request.NewPassword)
            || string.IsNullOrWhiteSpace(request.ConfirmPassword))
            throw new InvalidOperationException("New passwords do not match.");

        if (!string.Equals(request.NewPassword, request.ConfirmPassword, StringComparison.Ordinal))
            throw new InvalidOperationException("New passwords do not match.");

        var ruleError = PasswordHelper.ValidatePasswordRules(request.NewPassword);
        if (ruleError is not null)
            throw new InvalidOperationException(ruleError);

        if (PasswordHelper.Verify(request.NewPassword, user.PasswordHash))
            throw new InvalidOperationException("New password must be different from the temporary password.");

        user.PasswordHash = PasswordHelper.Hash(request.NewPassword);
        user.MustChangePassword = false;
        user.UpdatedAt = DateTime.UtcNow;

        await _users.UpdateAsync(user);
        await _users.SaveChangesAsync();
    }

    public async Task<LoginResponse> ChangePasswordAndReloginAsync(int userId, ChangePasswordRequest request)
    {
        await ChangePasswordAsync(userId, request);
        var user = await _users.GetByIdAsync(userId)
            ?? throw new InvalidOperationException("Unable to change password.");

        return new LoginResponse
        {
            Token = GenerateToken(user),
            Role = user.Role,
            Name = user.Name,
            Username = user.Username,
            UserId = user.UserId,
            VolunteerId = user.Role == Roles.Volunteer ? user.UserId : null,
            VolunteerCode = user.VolunteerCode,
            DistrictId = user.DistrictId,
            DistrictName = user.District?.NameEnglish,
            DistrictNameEnglish = user.District?.NameEnglish,
            DistrictNameTamil = user.District?.NameTamil,
            MustChangePassword = false
        };
    }

    private string GenerateToken(User user)
    {
        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.UserId.ToString()),
            new("UserId", user.UserId.ToString()),
            new(ClaimTypes.NameIdentifier, user.UserId.ToString()),
            new(ClaimTypes.Role, user.Role),
            new("Role", user.Role),
            new("Name", user.Name),
            new("Username", user.Username),
            new(ClaimTypes.Name, user.Username),
            new("MustChangePassword", user.MustChangePassword ? "true" : "false")
        };

        if (user.DistrictId.HasValue)
            claims.Add(new Claim("DistrictId", user.DistrictId.Value.ToString()));

        if (user.Role == Roles.Volunteer)
        {
            claims.Add(new Claim("VolunteerId", user.UserId.ToString()));
            if (!string.IsNullOrEmpty(user.VolunteerCode))
                claims.Add(new Claim("VolunteerCode", user.VolunteerCode));
        }

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Key));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expires = DateTime.UtcNow.AddHours(_jwt.ExpiresInHours);

        var token = new JwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            claims: claims,
            expires: expires,
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
