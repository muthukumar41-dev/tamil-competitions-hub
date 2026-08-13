using Microsoft.AspNetCore.Http;

namespace TamilCompetitionsHub.Business.Interfaces;

public interface IFileStorageService
{
    Task<(string RelativePath, string OriginalName, string ContentType)> SaveBrochureAsync(IFormFile file);
    void DeleteIfExists(string? relativePath);
    (Stream Stream, string ContentType)? OpenRead(string relativePath, string? contentType);
}
