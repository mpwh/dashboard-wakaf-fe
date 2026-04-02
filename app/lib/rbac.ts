// ============================================================
// RBAC – Two-Tier (Org → Branch) Role-Based Access Control
// ============================================================

export const ROLE_IDS = [
  'super_admin',
  'admin',
  'nazhir',
  'wakif',
  'mauquf_alaih'
] as const

export type RoleId = (typeof ROLE_IDS)[number]

// Scope level: system-wide, org-level, or branch-level
export type ScopeLevel = 'system' | 'org' | 'branch'

// A single role assignment with its level and optional branch context
export interface ActiveRoleScope {
  role: RoleId
  level: ScopeLevel
  orgId?: string
  orgName?: string
  branchId?: string
  branchName?: string
  badge?: string
}

// ─── Labels ────────────────────────────────────────────────

export const ROLE_LABELS: Record<RoleId, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  nazhir: 'Nazhir',
  wakif: 'Wakif',
  mauquf_alaih: "Mauquf 'Alaih"
}

export const SCOPE_LEVEL_LABELS: Record<ScopeLevel, string> = {
  system: 'Sistem',
  org: 'Organisasi',
  branch: 'Cabang'
}

// Color tokens per level (Tailwind classes)
export const SCOPE_LEVEL_COLORS: Record<ScopeLevel, { bg: string; text: string; border: string; dot: string }> = {
  system: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200', dot: 'bg-rose-500' },
  org: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200', dot: 'bg-indigo-500' },
  branch: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', dot: 'bg-emerald-500' }
}

// ─── Role Groups ────────────────────────────────────────────

export const DASHBOARD_ROLES: RoleId[] = ['super_admin', 'admin', 'nazhir', 'wakif', 'mauquf_alaih']
export const MANAGEMENT_ROLES: RoleId[] = ['super_admin', 'admin', 'nazhir']
export const REPORTING_ROLES: RoleId[] = ['super_admin', 'admin', 'nazhir', 'wakif']
export const ADMIN_ONLY_ROLES: RoleId[] = ['super_admin', 'admin']
export const SUPER_ADMIN_ONLY_ROLES: RoleId[] = ['super_admin']

// Priority order: highest privilege first
export const ROLE_PRIORITY: RoleId[] = ['super_admin', 'admin', 'nazhir', 'wakif', 'mauquf_alaih']

// ─── Default Routes ──────────────────────────────────────────

export const ROLE_DEFAULT_ROUTE: Record<RoleId, string> = {
  super_admin: '/super-admin',
  admin: '/role/admin',
  nazhir: '/',
  wakif: '/role/wakif',
  mauquf_alaih: '/role/mauquf-alaih'
}

// ─── Scope Access Helpers ────────────────────────────────────

/** Can the scope view all branches (org or system level)? */
export const canViewAllBranches = (scope: ActiveRoleScope | null): boolean => {
  if (!scope) return false
  return scope.level === 'system' || scope.level === 'org'
}

/** Can the scope manage (create/edit/delete)? */
export const canManage = (scope: ActiveRoleScope | null): boolean => {
  if (!scope) return false
  return scope.role === 'super_admin' || scope.role === 'admin'
}

/** Can the scope approve/review? */
export const canApprove = (scope: ActiveRoleScope | null): boolean => {
  if (!scope) return false
  return scope.role === 'super_admin' || scope.role === 'admin' || scope.role === 'nazhir'
}

/** Does the scope match a specific branch? */
export const matchesBranch = (scope: ActiveRoleScope | null, branchId: string): boolean => {
  if (!scope) return false
  if (scope.level === 'system' || scope.level === 'org') return true
  return scope.branchId === branchId
}

// ─── Formatting Helpers ──────────────────────────────────────

export const formatRoleList = (roles: RoleId[]) => {
  return roles.map(role => ROLE_LABELS[role]).join(', ')
}

export const formatScopeLabel = (scope: ActiveRoleScope): string => {
  const roleLabel = ROLE_LABELS[scope.role]
  if (scope.level === 'system') return `${roleLabel} • Sistem`
  if (scope.level === 'org') return `${roleLabel} • ${scope.orgName || 'Organisasi'}`
  return `${roleLabel} • ${scope.branchName || 'Cabang'}`
}

export const resolveScopeBadge = (scope: ActiveRoleScope | null): string | null => {
  if (!scope) return null
  if (scope.branchId === 'BRC-MAF') return 'Wakaf Pengguanaan'
  if (scope.branchId === 'BRC-SUB') return 'Wakaf Produktif'
  return scope.badge ?? null
}

// ─── Resolution Helpers ──────────────────────────────────────

export const resolvePrimaryRole = (roles: RoleId[] = []): RoleId | null => {
  for (const role of ROLE_PRIORITY) {
    if (roles.includes(role)) return role
  }
  return null
}

export const resolvePrimaryScope = (scopes: ActiveRoleScope[]): ActiveRoleScope | null => {
  if (!scopes.length) return null
  // Prioritize by role priority first, then by level (system > org > branch)
  const levelOrder: Record<ScopeLevel, number> = { system: 0, org: 1, branch: 2 }
  return scopes.slice().sort((a, b) => {
    const roleDiff = ROLE_PRIORITY.indexOf(a.role) - ROLE_PRIORITY.indexOf(b.role)
    if (roleDiff !== 0) return roleDiff
    return levelOrder[a.level] - levelOrder[b.level]
  })[0]
}

export const resolveDefaultRoute = (scopes: ActiveRoleScope[] = []) => {
  const primary = resolvePrimaryScope(scopes)
  if (!primary) return '/'
  return ROLE_DEFAULT_ROUTE[primary.role]
}
