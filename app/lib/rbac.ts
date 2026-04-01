export const ROLE_IDS = [
  'super_admin',
  'admin',
  'nazhir',
  'wakif',
  'mauquf_alaih'
] as const

export type RoleId = (typeof ROLE_IDS)[number]

export const ROLE_LABELS: Record<RoleId, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  nazhir: 'Nazhir',
  wakif: 'Wakif',
  mauquf_alaih: "Mauquf 'alaih"
}

export const DASHBOARD_ROLES: RoleId[] = ['super_admin', 'admin', 'nazhir', 'wakif', 'mauquf_alaih']
export const MANAGEMENT_ROLES: RoleId[] = ['super_admin', 'admin', 'nazhir']
export const REPORTING_ROLES: RoleId[] = ['super_admin', 'admin', 'nazhir', 'wakif']
export const ADMIN_ONLY_ROLES: RoleId[] = ['super_admin', 'admin']
export const SUPER_ADMIN_ONLY_ROLES: RoleId[] = ['super_admin']

export const ROLE_PRIORITY: RoleId[] = ['super_admin', 'admin', 'nazhir', 'wakif', 'mauquf_alaih']

export const ROLE_DEFAULT_ROUTE: Record<RoleId, string> = {
  super_admin: '/super-admin',
  admin: '/role/admin',
  nazhir: '/role/nazhir',
  wakif: '/role/wakif',
  mauquf_alaih: '/role/mauquf-alaih'
}

export const formatRoleList = (roles: RoleId[]) => {
  return roles.map(role => ROLE_LABELS[role]).join(', ')
}

export const resolvePrimaryRole = (roles: RoleId[] = []): RoleId | null => {
  for (const role of ROLE_PRIORITY) {
    if (roles.includes(role)) return role
  }
  return null
}

export const resolveDefaultRoute = (roles: RoleId[] = []) => {
  const primaryRole = resolvePrimaryRole(roles)
  if (!primaryRole) return '/'
  return ROLE_DEFAULT_ROUTE[primaryRole]
}
