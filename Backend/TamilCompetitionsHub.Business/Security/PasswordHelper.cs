using System.Security.Cryptography;

namespace TamilCompetitionsHub.Business.Security;

public static class PasswordHelper
{
    private const string Upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private const string Lower = "abcdefghijkmnopqrstuvwxyz";
    private const string Digits = "23456789";
    private const string Special = "!@#$%&*?";
    private const string All = Upper + Lower + Digits + Special;

    public static string Hash(string password) =>
        BCrypt.Net.BCrypt.HashPassword(password);

    public static bool Verify(string password, string hash)
    {
        if (string.IsNullOrEmpty(password) || string.IsNullOrEmpty(hash))
            return false;
        try
        {
            return BCrypt.Net.BCrypt.Verify(password, hash);
        }
        catch
        {
            return false;
        }
    }

    public static string GenerateTemporaryPassword(int length = 12)
    {
        if (length < 12)
            length = 12;

        var chars = new char[length];
        chars[0] = Upper[RandomNumberGenerator.GetInt32(Upper.Length)];
        chars[1] = Lower[RandomNumberGenerator.GetInt32(Lower.Length)];
        chars[2] = Digits[RandomNumberGenerator.GetInt32(Digits.Length)];
        chars[3] = Special[RandomNumberGenerator.GetInt32(Special.Length)];

        for (var i = 4; i < length; i++)
            chars[i] = All[RandomNumberGenerator.GetInt32(All.Length)];

        // Cryptographically shuffle
        for (var i = chars.Length - 1; i > 0; i--)
        {
            var j = RandomNumberGenerator.GetInt32(i + 1);
            (chars[i], chars[j]) = (chars[j], chars[i]);
        }

        return new string(chars);
    }

    public static string? ValidatePasswordRules(string? password)
    {
        if (string.IsNullOrWhiteSpace(password) || password.Length < 12)
            return "Password does not meet the required security rules.";

        var hasUpper = password.Any(char.IsUpper);
        var hasLower = password.Any(char.IsLower);
        var hasDigit = password.Any(char.IsDigit);
        var hasSpecial = password.Any(c => !char.IsLetterOrDigit(c));

        if (!hasUpper || !hasLower || !hasDigit || !hasSpecial)
            return "Password does not meet the required security rules.";

        return null;
    }

    public static string FormatVolunteerId(int sequence) =>
        $"VOL{sequence.ToString().PadLeft(3, '0')}";

    public static string UsernameFromVolunteerId(string volunteerId) =>
        volunteerId.Trim().ToLowerInvariant();
}
