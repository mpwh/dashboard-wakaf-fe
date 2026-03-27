import type { RoleId } from '~/lib/rbac'

type ScopeType = 'GLOBAL' | 'ORGANIZATION' | 'BRANCH'

type AssignmentItem = {
  role: RoleId
  scope_type: ScopeType
  scope_id: number | null
}

type MockOrganization = {
  id: number
  name: string
  is_active: boolean
}

type MockBranch = {
  id: number
  organization_id: number
  name: string
  code: string
  is_active: boolean
}

type MockUser = {
  id: number
  username: string
  password: string
  email: string
  first_name: string
  last_name: string
  is_active: boolean
  assignments: AssignmentItem[]
}

type UserContext = {
  id: number
  username: string
  first_name: string
  last_name: string
  email: string
  roles: RoleId[]
  permissions: string[]
  organization: { id: number; name: string } | null
  branch: { id: number; name: string; code: string } | null
}

type SuperAdminUserPayload = UserContext & {
  is_active: boolean
  assignments: AssignmentItem[]
}

type SummaryPayload = {
  total_users: number
  active_users: number
  total_organizations: number
  total_branches: number
  super_admin_users: number
}

const STORAGE_KEY = 'wakaf_mock_db_v1'

const seedOrganizations: MockOrganization[] = [
  { id: 1, name: 'Wakaf Nusantara', is_active: true },
  { id: 2, name: 'Wakaf Umat', is_active: true },
]

const seedBranches: MockBranch[] = [
  { id: 1, organization_id: 1, name: 'Depok Utama', code: 'DEP-01', is_active: true },
  { id: 2, organization_id: 1, name: 'Bandung Operasional', code: 'BDG-01', is_active: true },
  { id: 3, organization_id: 2, name: 'Jakarta Pusat', code: 'JKT-01', is_active: true },
]

const seedUsers: MockUser[] = [
  {
    id: 1,
    username: 'superadmin',
    password: 'Admin123!',
    email: 'superadmin@local.test',
    first_name: 'Super',
    last_name: 'Admin',
    is_active: true,
    assignments: [{ role: 'super_admin', scope_type: 'GLOBAL', scope_id: null }],
  },
  {
    id: 2,
    username: 'admin',
    password: 'Admin123!',
    email: 'admin@local.test',
    first_name: 'Rina',
    last_name: 'Admin',
    is_active: true,
    assignments: [{ role: 'admin', scope_type: 'ORGANIZATION', scope_id: 1 }],
  },
  {
    id: 3,
    username: 'nazhir',
    password: 'Admin123!',
    email: 'nazhir@local.test',
    first_name: 'Budi',
    last_name: 'Nazhir',
    is_active: true,
    assignments: [{ role: 'nazhir', scope_type: 'BRANCH', scope_id: 2 }],
  },
  {
    id: 4,
    username: 'wakif',
    password: 'Admin123!',
    email: 'wakif@local.test',
    first_name: 'Siti',
    last_name: 'Wakif',
    is_active: true,
    assignments: [{ role: 'wakif', scope_type: 'BRANCH', scope_id: 1 }],
  },
  {
    id: 5,
    username: 'mauquf',
    password: 'Admin123!',
    email: 'mauquf@local.test',
    first_name: 'Ali',
    last_name: "Mauquf",
    is_active: true,
    assignments: [{ role: 'mauquf_alaih', scope_type: 'BRANCH', scope_id: 3 }],
  },
]

const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value))

const uniqueRoles = (assignments: AssignmentItem[]) =>
  [...new Set(assignments.map(item => item.role))].sort() as RoleId[]

export const useMockDb = () => {
  const initialized = useState<boolean>('mockdb.initialized', () => false)
  const organizations = useState<MockOrganization[]>('mockdb.organizations', () => clone(seedOrganizations))
  const branches = useState<MockBranch[]>('mockdb.branches', () => clone(seedBranches))
  const users = useState<MockUser[]>('mockdb.users', () => clone(seedUsers))

  const persist = () => {
    if (!import.meta.client) return

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        organizations: organizations.value,
        branches: branches.value,
        users: users.value,
      })
    )
  }

  const init = () => {
    if (initialized.value) return

    if (import.meta.client) {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        try {
          const parsed = JSON.parse(raw)
          organizations.value = parsed.organizations || clone(seedOrganizations)
          branches.value = parsed.branches || clone(seedBranches)
          users.value = parsed.users || clone(seedUsers)
        } catch {
          organizations.value = clone(seedOrganizations)
          branches.value = clone(seedBranches)
          users.value = clone(seedUsers)
          persist()
        }
      } else {
        persist()
      }
    }

    initialized.value = true
  }

  const getNextId = (items: { id: number }[]) =>
    items.length ? Math.max(...items.map(item => item.id)) + 1 : 1

  const resolveUserContext = (user: MockUser): UserContext => {
    const roles = uniqueRoles(user.assignments)

    let organization: { id: number; name: string } | null = null
    let branch: { id: number; name: string; code: string } | null = null

    const branchAssignment = user.assignments.find(item => item.scope_type === 'BRANCH' && item.scope_id !== null)
    if (branchAssignment?.scope_id) {
      const branchModel = branches.value.find(item => item.id === branchAssignment.scope_id)
      if (branchModel) {
        branch = {
          id: branchModel.id,
          name: branchModel.name,
          code: branchModel.code,
        }
        const orgModel = organizations.value.find(item => item.id === branchModel.organization_id)
        if (orgModel) {
          organization = { id: orgModel.id, name: orgModel.name }
        }
      }
    }

    if (!organization) {
      const orgAssignment = user.assignments.find(item => item.scope_type === 'ORGANIZATION' && item.scope_id !== null)
      if (orgAssignment?.scope_id) {
        const orgModel = organizations.value.find(item => item.id === orgAssignment.scope_id)
        if (orgModel) {
          organization = { id: orgModel.id, name: orgModel.name }
        }
      }
    }

    return {
      id: user.id,
      username: user.username,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      roles,
      permissions: roles.map(role => `role.${role}`),
      organization,
      branch,
    }
  }

  const authenticate = (username: string, password: string): UserContext => {
    init()

    const found = users.value.find(item => item.username === username)
    if (!found || found.password !== password) {
      throw new Error('Invalid username or password.')
    }
    if (!found.is_active) {
      throw new Error('User account is inactive.')
    }

    return resolveUserContext(found)
  }

  const getUserContextById = (id: number): UserContext | null => {
    init()
    const found = users.value.find(item => item.id === id)
    return found ? resolveUserContext(found) : null
  }

  const getSummary = (): SummaryPayload => {
    init()
    return {
      total_users: users.value.length,
      active_users: users.value.filter(item => item.is_active).length,
      total_organizations: organizations.value.length,
      total_branches: branches.value.length,
      super_admin_users: users.value.filter(item =>
        item.assignments.some(assign => assign.role === 'super_admin' && assign.scope_type === 'GLOBAL')
      ).length,
    }
  }

  const listUsers = (): SuperAdminUserPayload[] => {
    init()
    return users.value
      .slice()
      .sort((a, b) => a.username.localeCompare(b.username))
      .map(item => {
        const context = resolveUserContext(item)
        return {
          ...context,
          is_active: item.is_active,
          assignments: clone(item.assignments),
        }
      })
  }

  const listOrganizations = () => {
    init()

    return organizations.value
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(item => ({
        id: item.id,
        name: item.name,
        is_active: item.is_active,
        branch_count: branches.value.filter(branch => branch.organization_id === item.id).length,
        user_count: users.value.filter(user =>
          user.assignments.some(assign => {
            if (assign.scope_type === 'ORGANIZATION') return assign.scope_id === item.id
            if (assign.scope_type === 'BRANCH') {
              const branch = branches.value.find(b => b.id === assign.scope_id)
              return branch?.organization_id === item.id
            }
            return false
          })
        ).length,
      }))
  }

  const listBranches = () => {
    init()

    return branches.value
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
      .map(item => {
        const org = organizations.value.find(orgItem => orgItem.id === item.organization_id)
        return {
          id: item.id,
          name: item.name,
          code: item.code,
          organization_id: item.organization_id,
          organization_name: org?.name || '-',
          is_active: item.is_active,
          user_count: users.value.filter(user =>
            user.assignments.some(assign => assign.scope_type === 'BRANCH' && assign.scope_id === item.id)
          ).length,
        }
      })
  }

  const createUser = (payload: {
    username: string
    password: string
    email: string
    first_name: string
    last_name: string
    is_active: boolean
    assignments: AssignmentItem[]
  }) => {
    init()

    if (!payload.assignments.length) throw new Error('Assignments wajib diisi.')
    if (users.value.some(item => item.username === payload.username)) {
      throw new Error('Username already exists.')
    }

    users.value.push({
      id: getNextId(users.value),
      username: payload.username,
      password: payload.password,
      email: payload.email,
      first_name: payload.first_name,
      last_name: payload.last_name,
      is_active: payload.is_active,
      assignments: clone(payload.assignments),
    })

    persist()
  }

  const updateUserAssignments = (userId: number, assignments: AssignmentItem[]) => {
    init()
    if (!assignments.length) throw new Error('Assignments wajib diisi.')

    const user = users.value.find(item => item.id === userId)
    if (!user) throw new Error('User not found.')

    user.assignments = clone(assignments)
    persist()
  }

  const updateUser = (userId: number, payload: { is_active?: boolean }) => {
    init()
    const user = users.value.find(item => item.id === userId)
    if (!user) throw new Error('User not found.')

    if (typeof payload.is_active === 'boolean') user.is_active = payload.is_active
    persist()
  }

  const deleteUser = (userId: number) => {
    init()
    users.value = users.value.filter(item => item.id !== userId)
    persist()
  }

  const createOrganization = (payload: { name: string; is_active: boolean }) => {
    init()
    if (!payload.name.trim()) throw new Error('Nama organization wajib diisi.')
    if (organizations.value.some(item => item.name.toLowerCase() === payload.name.toLowerCase())) {
      throw new Error('Organization sudah ada.')
    }

    organizations.value.push({
      id: getNextId(organizations.value),
      name: payload.name.trim(),
      is_active: payload.is_active,
    })
    persist()
  }

  const updateOrganization = (organizationId: number, payload: { is_active?: boolean; name?: string }) => {
    init()
    const organization = organizations.value.find(item => item.id === organizationId)
    if (!organization) throw new Error('Organization not found.')

    if (typeof payload.is_active === 'boolean') organization.is_active = payload.is_active
    if (typeof payload.name === 'string' && payload.name.trim()) organization.name = payload.name.trim()
    persist()
  }

  const deleteOrganization = (organizationId: number) => {
    init()

    const branchIds = branches.value
      .filter(item => item.organization_id === organizationId)
      .map(item => item.id)

    organizations.value = organizations.value.filter(item => item.id !== organizationId)
    branches.value = branches.value.filter(item => item.organization_id !== organizationId)

    users.value = users.value.map(user => ({
      ...user,
      assignments: user.assignments.filter(assign => {
        if (assign.scope_type === 'ORGANIZATION') return assign.scope_id !== organizationId
        if (assign.scope_type === 'BRANCH') return !branchIds.includes(assign.scope_id || -1)
        return true
      }),
    }))

    persist()
  }

  const createBranch = (payload: {
    organization_id: number
    name: string
    code: string
    is_active: boolean
  }) => {
    init()

    if (!organizations.value.some(item => item.id === payload.organization_id)) {
      throw new Error('Organization not found.')
    }

    if (
      branches.value.some(item =>
        item.organization_id === payload.organization_id
        && item.code.toLowerCase() === payload.code.toLowerCase()
      )
    ) {
      throw new Error('Kode branch sudah dipakai di organization ini.')
    }

    branches.value.push({
      id: getNextId(branches.value),
      organization_id: payload.organization_id,
      name: payload.name.trim(),
      code: payload.code.trim().toUpperCase(),
      is_active: payload.is_active,
    })

    persist()
  }

  const updateBranch = (branchId: number, payload: { is_active?: boolean }) => {
    init()
    const branch = branches.value.find(item => item.id === branchId)
    if (!branch) throw new Error('Branch not found.')

    if (typeof payload.is_active === 'boolean') branch.is_active = payload.is_active
    persist()
  }

  const deleteBranch = (branchId: number) => {
    init()
    branches.value = branches.value.filter(item => item.id !== branchId)
    users.value = users.value.map(user => ({
      ...user,
      assignments: user.assignments.filter(assign => !(assign.scope_type === 'BRANCH' && assign.scope_id === branchId)),
    }))
    persist()
  }

  const resetSeedData = () => {
    organizations.value = clone(seedOrganizations)
    branches.value = clone(seedBranches)
    users.value = clone(seedUsers)
    persist()
  }

  return {
    init,
    authenticate,
    getUserContextById,
    getSummary,
    listUsers,
    listOrganizations,
    listBranches,
    createUser,
    updateUserAssignments,
    updateUser,
    deleteUser,
    createOrganization,
    updateOrganization,
    deleteOrganization,
    createBranch,
    updateBranch,
    deleteBranch,
    resetSeedData,
  }
}
