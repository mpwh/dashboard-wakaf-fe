import type { ActiveRoleScope, RoleId } from '~/lib/rbac'
import {
  resolvePrimaryScope,
  resolveDefaultRoute,
  canViewAllBranches,
  canManage,
  canApprove,
  resolveScopeBadge,
  formatScopeLabel,
} from '~/lib/rbac'

// ─── Mock Scopes (dummy until backend provides real org/branch data) ──────────
// Each entry represents one role assignment for a user.
// A user may have multiple scopes (e.g., Admin Org + Nazhir branch).
export const MOCK_SCOPE_PRESETS: Record<string, ActiveRoleScope[]> = {
  // Super Admin – system-wide, no org/branch restriction
  super_admin: [
    {
      role: 'super_admin',
      level: 'system',
    }
  ],

  // Nazhir Cabang MAF Situdaun
  org_nazhir: [
    {
      role: 'nazhir',
      level: 'branch',
      orgId: 'ORG-LWP',
      orgName: 'MAF Situdaun',
      branchId: 'BRC-MAF',
      branchName: 'MAF Situdaun',
      badge: 'Wakaf Pengguanaan',
    }
  ],

  // Admin Cabang – manages only their branch
  branch_admin: [
    {
      role: 'admin',
      level: 'branch',
      orgId: 'ORG-LWP',
      orgName: 'MAF Situdaun',
      branchId: 'BRC-JKT',
      branchName: 'Cabang Jakarta Selatan',
      badge: 'Wakaf Produktif',
    }
  ],

  // Nazhir Cabang Burdah Laundry – reviews only Burdah Laundry Situdaun branch
  branch_nazhir: [
    {
      role: 'nazhir',
      level: 'branch',
      orgId: 'ORG-LWP',
      orgName: 'MAF Situdaun',
      branchId: 'BRC-SUB',
      branchName: 'Burdah Laundry Situdaun',
      badge: 'Wakaf Penggunaan',
    }
  ],

  // Wakif – can only submit waqf
  wakif: [
    {
      role: 'wakif',
      level: 'branch',
      orgId: 'ORG-LWP',
      orgName: 'MAF Situdaun',
      branchId: 'BRC-JKT',
      branchName: 'Cabang Jakarta Selatan',
      badge: 'Wakaf Produktif',
    }
  ],

  // Mauquf Alaih – beneficiary, read-only
  mauquf_alaih: [
    {
      role: 'mauquf_alaih',
      level: 'branch',
      orgId: 'ORG-LWP',
      orgName: 'MAF Situdaun',
      branchId: 'BRC-JKT',
      branchName: 'Cabang Jakarta Selatan',
      badge: 'Wakaf Produktif',
    }
  ],
}

// ─── Types ─────────────────────────────────────────────────────────────────

// Reflects the Django backend CurrentUserSerializer structure
type DjangoUserRole = { id: number; name: string }
type DjangoUserPayload = {
  id: number
  username: string
  email: string
  first_name: string
  last_name: string
  role: DjangoUserRole | null
  // Future backend fields (not yet available):
  assigned_scopes?: Array<{
    role: string
    level: string
    org_id?: string
    org_name?: string
    branch_id?: string
    branch_name?: string
  }>
  is_authenticated: boolean
}

export type UserContext = {
  id: number
  username: string
  first_name: string
  last_name: string
  email: string
  // All scopes this user is assigned to
  assignedScopes: ActiveRoleScope[]
  // Legacy flat fields (derived from primary scope for convenience)
  roles: RoleId[]
  permissions: string[]
}

// ─── Cookie Keys ────────────────────────────────────────────────────────────

const USER_COOKIE_KEY = 'wakaf_user'
const ACTIVE_SCOPE_COOKIE_KEY = 'wakaf_active_scope'

// ─── Composable ─────────────────────────────────────────────────────────────

export const useAuth = () => {
  const userCookie = useCookie<UserContext | null>(USER_COOKIE_KEY, { sameSite: 'lax', secure: false, default: () => null })
  const activeScopeCookie = useCookie<ActiveRoleScope | null>(ACTIVE_SCOPE_COOKIE_KEY, { sameSite: 'lax', secure: false, default: () => null })

  const user = useState<UserContext | null>('auth.user', () => null)
  const initialized = useState<boolean>('auth.initialized', () => false)
  const isLoading = useState<boolean>('auth.loading', () => false)
  const activeScopeState = useState<ActiveRoleScope | null>('auth.activeScope', () => null)

  // ── Computed ──────────────────────────────────────────────────────────────

  const isAuthenticated = computed(() => Boolean(user.value))

  const assignedScopes = computed<ActiveRoleScope[]>(() => user.value?.assignedScopes ?? [])

  /** The currently active scope (role + level + branch/org context) */
  const activeScope = computed<ActiveRoleScope | null>(() => {
    if (!user.value) return null
    const scopes = assignedScopes.value
    if (!scopes.length) return null

    // If stored scope is still valid, use it
    const stored = activeScopeState.value
    if (stored) {
      const isValid = scopes.some(
        s => s.role === stored.role && s.level === stored.level && (s.branchId ?? null) === (stored.branchId ?? null)
      )
      if (isValid) return stored
    }

    return resolvePrimaryScope(scopes)
  })

  const primaryRole = computed<RoleId | null>(() => activeScope.value?.role ?? null)

  const activeRole = computed<RoleId | null>(() => activeScope.value?.role ?? null)

  const defaultRoute = computed(() => resolveDefaultRoute(assignedScopes.value))

  const fullName = computed(() => {
    if (!user.value) return ''
    return `${user.value.first_name} ${user.value.last_name}`.trim() || user.value.username
  })

  // Scope-level helpers
  const scopeType = computed(() => activeScope.value?.level ?? 'GLOBAL')
  const hasGlobalScope = computed(() => activeScope.value?.level === 'system' || activeScope.value?.level === 'org')
  const isSystemLevel = computed(() => activeScope.value?.level === 'system')
  const isOrgLevel = computed(() => activeScope.value?.level === 'org')
  const isBranchLevel = computed(() => activeScope.value?.level === 'branch')
  const scopeId = computed(() => activeScope.value?.branchId ?? activeScope.value?.orgId ?? null)

  const scopeDisplayLabel = computed(() => {
    if (!activeScope.value) return 'Tidak ada scope'
    return formatScopeLabel(activeScope.value)
  })

  const canSwitchScope = computed(() => assignedScopes.value.length > 1)

  // ── Persistence ───────────────────────────────────────────────────────────

  const persistUser = (u: UserContext | null) => {
    user.value = u
    userCookie.value = u
  }

  const persistActiveScope = (scope: ActiveRoleScope | null) => {
    activeScopeState.value = scope
    activeScopeCookie.value = scope
    if (import.meta.client) {
      if (!scope) localStorage.removeItem(ACTIVE_SCOPE_COOKIE_KEY)
      else localStorage.setItem(ACTIVE_SCOPE_COOKIE_KEY, JSON.stringify(scope))
    }
  }

  const loadStoredActiveScope = () => {
    if (activeScopeCookie.value) {
      activeScopeState.value = activeScopeCookie.value
      return
    }
    if (!import.meta.client) return
    try {
      const raw = localStorage.getItem(ACTIVE_SCOPE_COOKIE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw) as ActiveRoleScope
        activeScopeState.value = parsed
        activeScopeCookie.value = parsed
      }
    } catch { /* ignore */ }
  }

  // ── Actions ───────────────────────────────────────────────────────────────

  const switchActiveScope = (scope: ActiveRoleScope) => {
    const scopes = assignedScopes.value
    const isValid = scopes.some(
      s => s.role === scope.role && s.level === scope.level && (s.branchId ?? null) === (scope.branchId ?? null)
    )
    if (!isValid) return
    persistActiveScope(scope)
  }

  /** Legacy helper – switch by RoleId only (picks first matching scope) */
  const switchActiveRole = (role: RoleId) => {
    const scopes = assignedScopes.value
    const match = scopes.find(s => s.role === role)
    if (match) persistActiveScope(match)
  }

  const canAccess = (allowedRoles?: RoleId[], requiredLevel?: 'org' | 'branch' | 'system') => {
    if (!allowedRoles || allowedRoles.length === 0) return true
    if (!user.value) return false
    const scope = activeScope.value
    if (!scope) return false
    const roleOk = allowedRoles.includes(scope.role)
    const levelOk = requiredLevel ? scope.level === requiredLevel : true
    return roleOk && levelOk
  }

  // ── Django Mapping ────────────────────────────────────────────────────────

  const resolveDjangoUserContext = (djangoUser: DjangoUserPayload): UserContext => {
    let roleLabel: RoleId = 'nazhir'
    if (djangoUser.role?.name) {
      const dbRole = djangoUser.role.name.toLowerCase()
      if (dbRole === 'admin') roleLabel = djangoUser.username === 'superadmin' ? 'super_admin' : 'admin'
      else if (['nazhir', 'wakif', 'mauquf_alaih'].includes(dbRole)) roleLabel = dbRole as RoleId
    } else if (djangoUser.username === 'superadmin') {
      roleLabel = 'super_admin'
    } else if (djangoUser.username === 'admin') {
      roleLabel = 'admin'
    }

    // ⚡ DUMMY: Until backend provides real assigned_scopes, we build a mock scope
    let assignedScopes: ActiveRoleScope[]

    if (djangoUser.assigned_scopes && djangoUser.assigned_scopes.length > 0) {
      // Real backend data
      assignedScopes = djangoUser.assigned_scopes.map(s => ({
        role: s.role as RoleId,
        level: s.level as ActiveRoleScope['level'],
        orgId: s.org_id,
        orgName: s.org_name,
        branchId: s.branch_id,
        branchName: s.branch_name,
        badge: resolveScopeBadge({
          role: s.role as RoleId,
          level: s.level as ActiveRoleScope['level'],
          orgId: s.org_id,
          orgName: s.org_name,
          branchId: s.branch_id,
          branchName: s.branch_name,
        }),
      }))
    } else {
      // ⚡ DUMMY fallback: build a single scope from role
      const level: ActiveRoleScope['level'] = roleLabel === 'super_admin' ? 'system' : 'org'
      assignedScopes = [{
        role: roleLabel,
        level,
        orgId: level !== 'system' ? 'ORG-LWP' : undefined,
        orgName: level !== 'system' ? 'MAF Situdaun' : undefined,
        badge: resolveScopeBadge({
          role: roleLabel,
          level,
          orgId: level !== 'system' ? 'ORG-LWP' : undefined,
          orgName: level !== 'system' ? 'MAF Situdaun' : undefined,
        }),
      }]
    }

    return {
      id: djangoUser.id,
      username: djangoUser.username,
      first_name: djangoUser.first_name,
      last_name: djangoUser.last_name,
      email: djangoUser.email,
      assignedScopes,
      roles: assignedScopes.map(s => s.role),
      permissions: assignedScopes.map(s => `role.${s.role}`),
    }
  }

  // ── API Integration ───────────────────────────────────────────────────────

  const login = async (username: string, password: string) => {
    try {
      const apiFetch = useApi()
      const res = await apiFetch<{ success: boolean; data: DjangoUserPayload; message: string }>('/api/auth/login/', {
        method: 'POST',
        body: { username, password }
      })
      if (!res.success || !res.data) throw new Error('Gagal memproses data login dari server.')

      const userContext = resolveDjangoUserContext(res.data)
      persistUser(userContext)

      loadStoredActiveScope()
      const currentStored = activeScopeState.value
      const scopes = userContext.assignedScopes
      const storedValid = currentStored && scopes.some(
        s => s.role === currentStored.role && s.level === currentStored.level
      )
      if (!storedValid) {
        persistActiveScope(resolvePrimaryScope(scopes))
      }

      initialized.value = true
      return res.data
    } catch (error: any) {
      throw {
        data: {
          detail: error?.data?.message || error?.data?.detail || error?.message || 'Login gagal. Periksa username/password.',
        },
      }
    }
  }

  const fetchMe = async () => {
    if (!user.value && userCookie.value) {
      user.value = userCookie.value
    }
    try {
      const apiFetch = useApi()
      const res = await apiFetch<any>('/api/auth/me/')
      const payload: DjangoUserPayload | null = (res?.data as DjangoUserPayload) || (res as DjangoUserPayload) || null

      if (payload && payload.id) {
        const nextUser = resolveDjangoUserContext(payload)
        persistUser(nextUser)
        return nextUser
      }
    } catch {
      // If the backend session is unavailable but we still have cached user data,
      // keep the local auth state so the user can stay on the current page.
      if (user.value || userCookie.value) {
        return user.value || userCookie.value
      }
      clearAuth()
      throw new Error('Sesi anda telah berakhir.')
    }
  }

  const clearAuth = () => {
    persistUser(null)
    persistActiveScope(null)
  }

  const logout = async () => {
    try {
      const apiFetch = useApi()
      await apiFetch('/api/auth/logout/', { method: 'POST' })
    } catch { /* ignored */ }
    clearAuth()
    initialized.value = true
  }

  const initAuth = async () => {
    if (initialized.value || isLoading.value) return
    isLoading.value = true
    try {
      if (!user.value && userCookie.value) {
        user.value = userCookie.value
      }
      if (!activeScopeState.value) loadStoredActiveScope()
      await fetchMe()
      if (user.value?.assignedScopes?.length) {
        const stored = activeScopeState.value
        const scopes = user.value.assignedScopes
        const storedValid = stored && scopes.some(s => s.role === stored.role && s.level === stored.level)
        if (!storedValid) persistActiveScope(resolvePrimaryScope(scopes))
      }
    } catch {
      // Preserve cached auth data if present; only clear when nothing is stored.
      if (!userCookie.value) {
        clearAuth()
      }
    } finally {
      initialized.value = true
      isLoading.value = false
    }
  }

  // ── Dev Helpers (only active in development) ──────────────────────────────

  /**
   * Override the current user's assigned scopes with a preset for testing.
   * Only works in dev mode. Pick a key from MOCK_SCOPE_PRESETS.
   */
  const setDevScopes = (presetKey: keyof typeof MOCK_SCOPE_PRESETS) => {
    if (!import.meta.dev) return
    const scopes = MOCK_SCOPE_PRESETS[presetKey].map(scope => ({
      ...scope,
      badge: resolveScopeBadge(scope),
    }))
    if (!scopes || !user.value) return
    // Patch user's assignedScopes in-place
    user.value = {
      ...user.value,
      assignedScopes: scopes,
      roles: scopes.map(s => s.role),
      permissions: scopes.map(s => `role.${s.role}`),
    }
    userCookie.value = user.value
    // Set active scope to the primary one from the preset
    const primary = resolvePrimaryScope(scopes)
    persistActiveScope(primary)
  }

  return {
    user,
    activeRole,
    activeScope,
    primaryRole,
    assignedScopes,
    defaultRoute,
    fullName,
    isAuthenticated,
    initialized,
    isLoading,
    scopeType,
    scopeId,
    hasGlobalScope,
    isSystemLevel,
    isOrgLevel,
    isBranchLevel,
    scopeDisplayLabel,
    canSwitchScope,
    login,
    logout,
    fetchMe,
    switchActiveScope,
    switchActiveRole,
    initAuth,
    canAccess,
    setDevScopes,
  }
}
