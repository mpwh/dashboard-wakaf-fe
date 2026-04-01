import type { RoleId } from '~/lib/rbac'
import { resolveDefaultRoute, resolvePrimaryRole } from '~/lib/rbac'

type OrganizationContext = {
  id: number
  name: string
}

type BranchContext = {
  id: number
  name: string
  code: string
}

type UserContext = {
  id: number
  username: string
  first_name: string
  last_name: string
  email: string
  roles: RoleId[]
  permissions: string[]
  organization: OrganizationContext | null
  branch: BranchContext | null
}

type LoginResponse = {
  access_token: string
  refresh_token: string
  token_type: string
  expires_in: number
  user: UserContext
}

const REFRESH_STORAGE_KEY = 'wakaf_refresh_token'
const ACTIVE_ROLE_STORAGE_KEY = 'wakaf_active_role'

export const useAuth = () => {
  const mockDb = useMockDb()
  const refreshTokenCookie = useCookie<string | null>(REFRESH_STORAGE_KEY, {
    sameSite: 'lax',
    secure: false,
    default: () => null
  })
  const activeRoleCookie = useCookie<RoleId | null>(ACTIVE_ROLE_STORAGE_KEY, {
    sameSite: 'lax',
    secure: false,
    default: () => null
  })

  const accessToken = useState<string | null>('auth.accessToken', () => null)
  const refreshToken = useState<string | null>('auth.refreshToken', () => null)
  const user = useState<UserContext | null>('auth.user', () => null)
  const initialized = useState<boolean>('auth.initialized', () => false)
  const isLoading = useState<boolean>('auth.loading', () => false)
  const activeRoleState = useState<RoleId | null>('auth.activeRole', () => null)

  const isAuthenticated = computed(() => Boolean(accessToken.value && user.value))
  const primaryRole = computed(() => resolvePrimaryRole(user.value?.roles || []))
  const activeRole = computed(() => {
    const roles = user.value?.roles || []
    if (activeRoleState.value && roles.includes(activeRoleState.value)) {
      return activeRoleState.value
    }
    return primaryRole.value
  })
  const defaultRoute = computed(() => resolveDefaultRoute([activeRole.value].filter(Boolean) as RoleId[]))
  const fullName = computed(() => {
    if (!user.value) return ''
    return `${user.value.first_name} ${user.value.last_name}`.trim() || user.value.username
  })

  const loadStoredRefreshToken = () => {
    if (refreshTokenCookie.value) {
      refreshToken.value = refreshTokenCookie.value
      return
    }

    if (import.meta.client) {
      const stored = localStorage.getItem(REFRESH_STORAGE_KEY)
      if (stored) {
        refreshToken.value = stored
        refreshTokenCookie.value = stored
      }
    }
  }

  const persistRefreshToken = (token: string | null) => {
    refreshToken.value = token
    refreshTokenCookie.value = token
    if (!import.meta.client) return
    if (!token) {
      localStorage.removeItem(REFRESH_STORAGE_KEY)
      return
    }
    localStorage.setItem(REFRESH_STORAGE_KEY, token)
  }

  const canAccess = (allowedRoles?: RoleId[]) => {
    if (!allowedRoles || allowedRoles.length === 0) return true
    if (!user.value) return false
    const roleForCheck = activeRole.value || primaryRole.value
    if (roleForCheck) {
      return allowedRoles.includes(roleForCheck)
    }
    return user.value.roles.some(role => allowedRoles.includes(role))
  }

  const persistActiveRole = (role: RoleId | null) => {
    activeRoleState.value = role
    activeRoleCookie.value = role

    if (import.meta.client) {
      if (!role) {
        localStorage.removeItem(ACTIVE_ROLE_STORAGE_KEY)
      } else {
        localStorage.setItem(ACTIVE_ROLE_STORAGE_KEY, role)
      }
    }
  }

  const loadStoredActiveRole = () => {
    if (activeRoleCookie.value) {
      activeRoleState.value = activeRoleCookie.value
      return
    }

    if (!import.meta.client) return
    const stored = localStorage.getItem(ACTIVE_ROLE_STORAGE_KEY) as RoleId | null
    if (stored) {
      activeRoleState.value = stored
      activeRoleCookie.value = stored
    }
  }

  const switchActiveRole = (role: RoleId) => {
    const roles = user.value?.roles || []
    if (!roles.includes(role)) return
    persistActiveRole(role)
  }

  const applyLoginPayload = (payload: LoginResponse) => {
    accessToken.value = payload.access_token
    persistRefreshToken(payload.refresh_token)
    user.value = payload.user
    loadStoredActiveRole()
    if (!activeRoleState.value || !payload.user.roles.includes(activeRoleState.value)) {
      persistActiveRole(resolvePrimaryRole(payload.user.roles))
    }
  }

  const createTokenPair = () => {
    const seed = `${Date.now()}_${Math.random()}`
    return {
      access: `mock_access_${seed}`,
      refresh: `mock_refresh_${seed}`,
    }
  }

  const login = async (username: string, password: string) => {
    mockDb.init()

    let userContext
    try {
      userContext = mockDb.authenticate(username, password)
    } catch (error: any) {
      throw {
        data: {
          detail: error?.message || 'Login gagal. Periksa username/password.',
        },
      }
    }

    const tokenPair = createTokenPair()
    const response: LoginResponse = {
      access_token: tokenPair.access,
      refresh_token: tokenPair.refresh,
      token_type: 'Bearer',
      expires_in: 3600,
      user: userContext,
    }

    applyLoginPayload(response)
    initialized.value = true
    return response
  }

  const fetchMe = async () => {
    if (!accessToken.value || !user.value) throw new Error('Missing access token')

    mockDb.init()
    const nextUser = mockDb.getUserContextById(user.value.id)
    if (!nextUser) {
      clearAuth()
      throw new Error('User not found')
    }

    user.value = nextUser
    return nextUser
  }

  const refreshAccessToken = async () => {
    if (!refreshToken.value) return false

    const tokenPair = createTokenPair()
    accessToken.value = tokenPair.access
    persistRefreshToken(tokenPair.refresh)
    return true
  }

  const clearAuth = () => {
    accessToken.value = null
    user.value = null
    persistRefreshToken(null)
    persistActiveRole(null)
  }

  const logout = async () => {
    clearAuth()
    initialized.value = true
  }

  const initAuth = async () => {
    if (initialized.value || isLoading.value) return
    isLoading.value = true

    try {
      mockDb.init()

      if (!refreshToken.value) {
        loadStoredRefreshToken()
      }

      if (!activeRoleState.value) {
        loadStoredActiveRole()
      }

      if (accessToken.value) {
        try {
          await fetchMe()
          return
        } catch {
          accessToken.value = null
        }
      }

      const refreshed = await refreshAccessToken()
      if (!refreshed) {
        clearAuth()
        return
      }

      await fetchMe()
      if (user.value?.roles?.length) {
        if (!activeRoleState.value || !user.value.roles.includes(activeRoleState.value)) {
          persistActiveRole(resolvePrimaryRole(user.value.roles))
        }
      }
    } catch {
      clearAuth()
    } finally {
      initialized.value = true
      isLoading.value = false
    }
  }

  return {
    user,
    activeRole,
    primaryRole,
    defaultRoute,
    fullName,
    isAuthenticated,
    initialized,
    isLoading,
    login,
    logout,
    fetchMe,
    refreshAccessToken,
    switchActiveRole,
    initAuth,
    canAccess
  }
}
