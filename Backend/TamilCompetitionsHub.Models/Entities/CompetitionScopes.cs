namespace TamilCompetitionsHub.Models.Entities;

public static class CompetitionScopes
{
    public const string District = "District";
    public const string State = "State";

    public static bool IsValid(string? scope) =>
        scope is District or State;
}
