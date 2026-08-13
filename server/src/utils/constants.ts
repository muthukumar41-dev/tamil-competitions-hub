export const Roles = {
  Admin: 'Admin',
  Volunteer: 'Volunteer',
} as const

export const CompetitionScopes = {
  District: 'District',
  State: 'State',
} as const

export function isValidScope(scope: string): boolean {
  return scope === CompetitionScopes.District || scope === CompetitionScopes.State
}

export function normalizeScope(scope?: string | null): string | null {
  if (!scope || !scope.trim()) return null
  const s = scope.trim()
  if (/^state(-level)?$/i.test(s) || s.toLowerCase() === 'statelevel') {
    return CompetitionScopes.State
  }
  if (/^district$/i.test(s)) return CompetitionScopes.District
  return null
}
