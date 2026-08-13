using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using TamilCompetitionsHub.Business.Interfaces;

namespace TamilCompetitionsHub.Business.Services;

public class FileStorageService : IFileStorageService
{
    private static readonly HashSet<string> AllowedExtensions =
        new(StringComparer.OrdinalIgnoreCase) { ".pdf", ".jpg", ".jpeg", ".png" };

    private static readonly Dictionary<string, string> ContentTypes = new(StringComparer.OrdinalIgnoreCase)
    {
        [".pdf"] = "application/pdf",
        [".jpg"] = "image/jpeg",
        [".jpeg"] = "image/jpeg",
        [".png"] = "image/png"
    };

    private readonly string _webRoot;
    private readonly long _maxBytes;

    public FileStorageService(IWebHostEnvironment env, IConfiguration configuration)
    {
        _webRoot = env.WebRootPath ?? Path.Combine(env.ContentRootPath, "wwwroot");
        if (!long.TryParse(configuration["FileStorage:MaxBytes"], out _maxBytes))
            _maxBytes = 10_485_760L;
    }

    public async Task<(string RelativePath, string OriginalName, string ContentType)> SaveBrochureAsync(IFormFile file)
    {
        if (file.Length <= 0)
            throw new ArgumentException("Empty file.");
        if (file.Length > _maxBytes)
            throw new ArgumentException($"File exceeds maximum size of {_maxBytes / (1024 * 1024)} MB.");

        var ext = Path.GetExtension(file.FileName);
        if (string.IsNullOrEmpty(ext) || !AllowedExtensions.Contains(ext))
            throw new ArgumentException("Only PDF, JPG, JPEG, and PNG files are allowed.");

        var contentType = ContentTypes[ext];
        var folder = Path.Combine(_webRoot, "uploads", "brochures");
        Directory.CreateDirectory(folder);

        var fileName = $"{Guid.NewGuid():N}{ext.ToLowerInvariant()}";
        var fullPath = Path.Combine(folder, fileName);

        await using (var stream = new FileStream(fullPath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        var relative = Path.Combine("uploads", "brochures", fileName).Replace('\\', '/');
        return (relative, Path.GetFileName(file.FileName), contentType);
    }

    public void DeleteIfExists(string? relativePath)
    {
        if (string.IsNullOrWhiteSpace(relativePath))
            return;
        if (relativePath.StartsWith("seed/", StringComparison.OrdinalIgnoreCase))
            return;

        var full = Path.Combine(_webRoot, relativePath.Replace('/', Path.DirectorySeparatorChar));
        if (File.Exists(full))
            File.Delete(full);
    }

    public (Stream Stream, string ContentType)? OpenRead(string relativePath, string? contentType)
    {
        var full = Path.Combine(_webRoot, relativePath.Replace('/', Path.DirectorySeparatorChar));
        if (!File.Exists(full))
            return null;

        var ext = Path.GetExtension(full);
        var ct = contentType
            ?? (ContentTypes.TryGetValue(ext, out var mapped) ? mapped : "application/octet-stream");

        Stream stream = new FileStream(full, FileMode.Open, FileAccess.Read, FileShare.Read);
        return (stream, ct);
    }
}
