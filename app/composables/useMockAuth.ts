import { ref, computed } from 'vue'

export type ScopeLevel = 'system' | 'organization' | 'branch'
export type RoleType = 'super_admin' | 'admin' | 'nadzir' | 'wakif' | 'mauquf_alaih'

export interface UserSession {
  id: string
  name: string
  level: ScopeLevel
  role: RoleType 
  orgId: string | null
  branchId: string | null
}

// Global state for mock auth
const currentUser = ref<UserSession>({
  id: 'USR-01',
  name: 'Direktur Pusat (Super Admin)',
  level: 'system',
  role: 'super_admin',
  orgId: null,
  branchId: null
})

// Simulates matrix user profiles we can switch between
export const MOCK_USERS: Record<string, UserSession> = {
  system_admin: {
    id: 'USR-01',
    name: 'Direktur Pusat BWI',
    level: 'system',
    role: 'super_admin',
    orgId: null, branchId: null
  },
  org_admin: {
    id: 'USR-02',
    name: 'Manajer Operasional Nasional',
    level: 'organization',
    role: 'admin',
    orgId: 'ORG-LWP', branchId: null
  },
  org_nadzir: {
    id: 'USR-03',
    name: 'Dewan Pengawas Nasional',
    level: 'organization',
    role: 'nadzir',
    orgId: 'ORG-LWP', branchId: null
  },
  branch_admin: {
    id: 'USR-04',
    name: 'Staff Input Cabang Depok',
    level: 'branch',
    role: 'admin',
    orgId: 'ORG-LWP', branchId: 'BRC-DEPOK'
  },
  branch_nadzir: {
    id: 'USR-05',
    name: 'Pengawas Cabang Depok',
    level: 'branch',
    role: 'nadzir',
    orgId: 'ORG-LWP', branchId: 'BRC-DEPOK'
  }
}

export const useMockAuth = () => {
  const switchUser = (mockKey: string) => {
    if (MOCK_USERS[mockKey]) {
      currentUser.value = { ...MOCK_USERS[mockKey] }
    }
  }

  // Matrix Helpers
  const isSystemLevel = computed(() => currentUser.value.level === 'system')
  const isOrgLevel = computed(() => currentUser.value.level === 'organization')
  const isBranchLevel = computed(() => currentUser.value.level === 'branch')
  
  // Aggregate Views (System & Org) vs Operational (Branch)
  const isAggregatedView = computed(() => isSystemLevel.value || isOrgLevel.value)
  const isOperationalView = computed(() => isBranchLevel.value)

  // Action Helpers
  // Admin executes operators. Super Admin technically has admin capabilities.
  const canEdit = computed(() => currentUser.value.role === 'admin' || currentUser.value.role === 'super_admin')
  
  // Nadzir is purely review/evaluate
  const isReviewer = computed(() => currentUser.value.role === 'nadzir')

  // Specific user matching (e.g. "Do they have branch Depok?")
  const matchesOrg = (orgId: string) => isSystemLevel.value || currentUser.value.orgId === orgId
  const matchesBranch = (branchId: string) => isAggregatedView.value || currentUser.value.branchId === branchId
  
  return {
    currentUser,
    switchUser,
    isSystemLevel,
    isOrgLevel,
    isBranchLevel,
    isAggregatedView,
    isOperationalView,
    canEdit,
    isReviewer,
    matchesOrg,
    matchesBranch
  }
}
