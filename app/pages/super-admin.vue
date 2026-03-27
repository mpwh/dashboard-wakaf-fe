<script setup lang="ts">
import { Building2, GitBranch, Plus, RefreshCw, Save, ShieldCheck, Users } from 'lucide-vue-next'
import type { RoleId } from '~/lib/rbac'
import { ROLE_LABELS, SUPER_ADMIN_ONLY_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({
  allowedRoles: SUPER_ADMIN_ONLY_ROLES,
})

type AssignmentItem = {
  role: RoleId
  scope_type: 'GLOBAL' | 'ORGANIZATION' | 'BRANCH'
  scope_id: number | null
}

type UserPayload = {
  id: number
  username: string
  first_name: string
  last_name: string
  email: string
  is_active?: boolean
  roles: RoleId[]
  assignments: AssignmentItem[]
  organization: { id: number; name: string } | null
  branch: { id: number; name: string; code: string } | null
}

type OrganizationPayload = {
  id: number
  name: string
  is_active: boolean
  branch_count?: number
  user_count?: number
}

type BranchPayload = {
  id: number
  name: string
  code: string
  organization_id: number
  organization_name?: string
  is_active: boolean
  user_count?: number
}

type SummaryPayload = {
  total_users: number
  active_users: number
  total_organizations: number
  total_branches: number
  super_admin_users: number
}

const auth = useAuth()
const mockDb = useMockDb()

const loading = ref(false)
const panelError = ref('')
const users = ref<UserPayload[]>([])
const organizations = ref<OrganizationPayload[]>([])
const branches = ref<BranchPayload[]>([])
const summary = ref<SummaryPayload | null>(null)
const selectedUserId = ref<number | null>(null)

const showCreateUserModal = ref(false)
const showAssignAccessModal = ref(false)
const showCreateOrgModal = ref(false)
const showCreateBranchModal = ref(false)
const assignmentError = ref('')

const userForm = reactive({
  username: '',
  password: '',
  email: '',
  first_name: '',
  last_name: '',
  is_active: true,
})

const orgForm = reactive({
  name: '',
  is_active: true,
})

const branchForm = reactive({
  organization_id: null as number | null,
  name: '',
  code: '',
  is_active: true,
})

const assignmentDraft = reactive({
  role: 'admin' as RoleId,
  scope_type: 'ORGANIZATION' as 'GLOBAL' | 'ORGANIZATION' | 'BRANCH',
  organization_id: null as number | null,
  scope_id: null as number | null,
})

const newUserAssignments = ref<AssignmentItem[]>([])
const accessAssignments = ref<AssignmentItem[]>([])

const selectedUser = computed(() => users.value.find(item => item.id === selectedUserId.value) || null)

const parseApiError = (error: any, fallback: string) => {
  const detail = error?.data?.detail || error?.message
  if (typeof detail === 'string' && detail.trim()) return detail

  if (error?.data && typeof error.data === 'object') {
    try {
      return JSON.stringify(error.data)
    } catch {
      return fallback
    }
  }

  return fallback
}

const fetchAll = async () => {
  loading.value = true
  panelError.value = ''
  try {
    summary.value = mockDb.getSummary()
    users.value = mockDb.listUsers()
    organizations.value = mockDb.listOrganizations()
    branches.value = mockDb.listBranches()

    if (!selectedUserId.value && users.value.length > 0) {
      selectedUserId.value = users.value[0].id
    }
  } catch (error: any) {
    panelError.value = parseApiError(error, 'Gagal memuat data super admin.')
  } finally {
    loading.value = false
  }
}

watch(selectedUser, value => {
  accessAssignments.value = value ? [...(value.assignments || [])] : []
})

const resetAssignmentDraft = () => {
  assignmentDraft.role = 'admin'
  assignmentDraft.scope_type = 'ORGANIZATION'
  assignmentDraft.organization_id = null
  assignmentDraft.scope_id = null
}

const availableBranchesForDraft = computed(() => {
  if (assignmentDraft.scope_type !== 'BRANCH' || !assignmentDraft.organization_id) return []
  return branches.value.filter(
    branch => Number(branch.organization_id) === Number(assignmentDraft.organization_id)
  )
})

const addAssignment = (target: Ref<AssignmentItem[]>) => {
  assignmentError.value = ''

  if (assignmentDraft.role === 'super_admin' && assignmentDraft.scope_type !== 'GLOBAL') {
    assignmentError.value = 'Role super_admin hanya boleh pakai scope GLOBAL.'
    return
  }

  if (assignmentDraft.role !== 'super_admin' && assignmentDraft.scope_type === 'GLOBAL') {
    assignmentError.value = 'Hanya role super_admin yang boleh pakai scope GLOBAL.'
    return
  }

  if (
    assignmentDraft.scope_type !== 'GLOBAL'
    && (assignmentDraft.scope_id === null || Number.isNaN(Number(assignmentDraft.scope_id)))
  ) {
    assignmentError.value = 'Scope ID wajib dipilih untuk ORGANIZATION/BRANCH.'
    return
  }

  if (assignmentDraft.scope_type === 'BRANCH' && !assignmentDraft.organization_id) {
    assignmentError.value = 'Pilih organization dulu sebelum memilih branch.'
    return
  }

  const nextScopeId = assignmentDraft.scope_type === 'GLOBAL' ? null : Number(assignmentDraft.scope_id)
  const exists = target.value.some(
    item =>
      item.role === assignmentDraft.role
      && item.scope_type === assignmentDraft.scope_type
      && item.scope_id === nextScopeId
  )

  if (exists) {
    assignmentError.value = 'Assignment yang sama sudah ada.'
    return
  }

  target.value.push({
    role: assignmentDraft.role,
    scope_type: assignmentDraft.scope_type,
    scope_id: nextScopeId,
  })
  resetAssignmentDraft()
}

const removeAssignment = (target: Ref<AssignmentItem[]>, index: number) => {
  target.value.splice(index, 1)
}

watch(
  () => assignmentDraft.scope_type,
  value => {
    if (value !== 'BRANCH') {
      assignmentDraft.organization_id = null
    }
    assignmentDraft.scope_id = null
  }
)

watch(
  () => assignmentDraft.organization_id,
  () => {
    if (assignmentDraft.scope_type === 'BRANCH') {
      assignmentDraft.scope_id = null
    }
  }
)

watch(
  () => [assignmentDraft.role, assignmentDraft.scope_type, assignmentDraft.organization_id, assignmentDraft.scope_id],
  () => {
    assignmentError.value = ''
  }
)

const openCreateUserModal = () => {
  assignmentError.value = ''
  userForm.username = ''
  userForm.password = ''
  userForm.email = ''
  userForm.first_name = ''
  userForm.last_name = ''
  userForm.is_active = true
  newUserAssignments.value = []
  resetAssignmentDraft()
  showCreateUserModal.value = true
}

const openAssignAccessModal = () => {
  if (!selectedUser.value) return
  assignmentError.value = ''
  accessAssignments.value = [...(selectedUser.value.assignments || [])]
  resetAssignmentDraft()
  showAssignAccessModal.value = true
}

const createUser = async () => {
  if (newUserAssignments.value.length === 0) return

  assignmentError.value = ''

  try {
    mockDb.createUser({
      ...userForm,
      assignments: newUserAssignments.value,
    })
  } catch (error: any) {
    assignmentError.value = parseApiError(error, 'Gagal membuat user.')
    return
  }

  showCreateUserModal.value = false
  await fetchAll()
}

const saveAssignments = async () => {
  if (!selectedUserId.value) return

  assignmentError.value = ''

  try {
    mockDb.updateUserAssignments(selectedUserId.value, accessAssignments.value)
  } catch (error: any) {
    assignmentError.value = parseApiError(error, 'Gagal menyimpan scoped access.')
    return
  }

  showAssignAccessModal.value = false
  await fetchAll()
}

const toggleUserActive = async (userId: number, isActive: boolean) => {
  panelError.value = ''
  try {
    mockDb.updateUser(userId, { is_active: !isActive })
  } catch (error: any) {
    panelError.value = parseApiError(error, 'Gagal mengubah status user.')
    return
  }
  await fetchAll()
}

const deleteUser = async (userId: number) => {
  panelError.value = ''
  try {
    if (auth.user.value?.id === userId) {
      throw new Error('Tidak bisa menghapus user yang sedang login.')
    }
    mockDb.deleteUser(userId)
  } catch (error: any) {
    panelError.value = parseApiError(error, 'Gagal menghapus user.')
    return
  }
  if (selectedUserId.value === userId) {
    selectedUserId.value = null
  }
  await fetchAll()
}

const openCreateOrgModal = () => {
  orgForm.name = ''
  orgForm.is_active = true
  showCreateOrgModal.value = true
}

const createOrganization = async () => {
  panelError.value = ''
  try {
    mockDb.createOrganization({ ...orgForm })
  } catch (error: any) {
    panelError.value = parseApiError(error, 'Gagal membuat organization.')
    return
  }
  showCreateOrgModal.value = false
  await fetchAll()
}

const toggleOrganizationActive = async (organizationId: number, isActive: boolean) => {
  panelError.value = ''
  try {
    mockDb.updateOrganization(organizationId, { is_active: !isActive })
  } catch (error: any) {
    panelError.value = parseApiError(error, 'Gagal mengubah status organization.')
    return
  }
  await fetchAll()
}

const deleteOrganization = async (organizationId: number) => {
  panelError.value = ''
  try {
    mockDb.deleteOrganization(organizationId)
  } catch (error: any) {
    panelError.value = parseApiError(error, 'Gagal menghapus organization.')
    return
  }
  await fetchAll()
}

const openCreateBranchModal = () => {
  branchForm.organization_id = null
  branchForm.name = ''
  branchForm.code = ''
  branchForm.is_active = true
  showCreateBranchModal.value = true
}

const createBranch = async () => {
  if (!branchForm.organization_id) return

  panelError.value = ''
  try {
    mockDb.createBranch({
      organization_id: branchForm.organization_id,
      name: branchForm.name,
      code: branchForm.code,
      is_active: branchForm.is_active,
    })
  } catch (error: any) {
    panelError.value = parseApiError(error, 'Gagal membuat branch.')
    return
  }

  showCreateBranchModal.value = false
  await fetchAll()
}

const toggleBranchActive = async (branchId: number, isActive: boolean) => {
  panelError.value = ''
  try {
    mockDb.updateBranch(branchId, { is_active: !isActive })
  } catch (error: any) {
    panelError.value = parseApiError(error, 'Gagal mengubah status branch.')
    return
  }
  await fetchAll()
}

const deleteBranch = async (branchId: number) => {
  panelError.value = ''
  try {
    mockDb.deleteBranch(branchId)
  } catch (error: any) {
    panelError.value = parseApiError(error, 'Gagal menghapus branch.')
    return
  }
  await fetchAll()
}

const labelScope = (item: AssignmentItem) => {
  if (item.scope_type === 'GLOBAL') return 'GLOBAL'
  if (item.scope_type === 'ORGANIZATION') {
    const org = organizations.value.find(o => o.id === item.scope_id)
    return `ORG: ${org?.name || item.scope_id}`
  }
  const branch = branches.value.find(b => b.id === item.scope_id)
  return `BRANCH: ${branch?.name || item.scope_id}`
}

onMounted(async () => {
  await auth.initAuth()
  mockDb.init()
  await fetchAll()
})
</script>

<template>
  <div class="space-y-6">
    <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Super Admin Control Panel</h1>
          <p class="text-sm text-slate-600">List data sistem. Semua input dibuat lewat popup modal.</p>
        </div>
        <div class="flex gap-2">
          <Button class="gap-2" @click="fetchAll">
            <RefreshCw class="h-4 w-4" />
            Refresh Data
          </Button>
          <Button class="gap-2" @click="openCreateUserModal">
            <Plus class="h-4 w-4" />
            New User
          </Button>
        </div>
      </div>

      <div class="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Card class="border-slate-200"><CardContent class="p-4"><div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Users</div><div class="mt-1 text-2xl font-extrabold text-slate-900">{{ summary?.total_users || 0 }}</div></CardContent></Card>
        <Card class="border-slate-200"><CardContent class="p-4"><div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Users</div><div class="mt-1 text-2xl font-extrabold text-slate-900">{{ summary?.active_users || 0 }}</div></CardContent></Card>
        <Card class="border-slate-200"><CardContent class="p-4"><div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Organizations</div><div class="mt-1 text-2xl font-extrabold text-slate-900">{{ summary?.total_organizations || 0 }}</div></CardContent></Card>
        <Card class="border-slate-200"><CardContent class="p-4"><div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Branches</div><div class="mt-1 text-2xl font-extrabold text-slate-900">{{ summary?.total_branches || 0 }}</div></CardContent></Card>
        <Card class="border-slate-200"><CardContent class="p-4"><div class="text-xs font-semibold uppercase tracking-wider text-slate-500">Super Admin</div><div class="mt-1 text-2xl font-extrabold text-slate-900">{{ summary?.super_admin_users || 0 }}</div></CardContent></Card>
      </div>

      <p v-if="panelError" class="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
        {{ panelError }}
      </p>
    </section>

    <section class="grid gap-6 xl:grid-cols-3">
      <Card class="xl:col-span-2 border-slate-200">
        <CardHeader class="p-4 pb-2">
          <div class="flex items-center justify-between gap-3">
            <h3 class="flex items-center gap-2 font-bold text-slate-900"><Users class="h-4 w-4" /> User Access List</h3>
            <Button size="sm" variant="outline" :disabled="!selectedUser" class="gap-2" @click="openAssignAccessModal">
              <ShieldCheck class="h-4 w-4" />
              Edit Scoped Access
            </Button>
          </div>
        </CardHeader>
        <CardContent class="space-y-3 p-4">
          <div class="max-h-80 space-y-2 overflow-auto pr-1">
            <div
              v-for="item in users"
              :key="item.id"
              class="rounded-lg border px-3 py-3"
              :class="selectedUserId === item.id ? 'border-emerald-400 bg-emerald-50/40' : 'border-slate-200'"
              @click="selectedUserId = item.id"
            >
              <div class="flex items-center justify-between gap-2">
                <div>
                  <p class="font-semibold text-slate-900">{{ item.username }}</p>
                  <p class="text-xs text-slate-500">{{ item.email || '-' }}</p>
                  <p class="text-xs text-slate-500">Roles: {{ item.roles.join(', ') || '-' }}</p>
                </div>
                <div class="flex gap-1">
                  <Button size="sm" variant="outline" @click.stop="toggleUserActive(item.id, item.is_active ?? true)">{{ (item.is_active ?? true) ? 'Off' : 'On' }}</Button>
                  <Button size="sm" variant="destructive" @click.stop="deleteUser(item.id)">Hapus</Button>
                </div>
              </div>
              <div class="mt-2 space-y-1">
                <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">Assignments</p>
                <p v-for="assignment in item.assignments" :key="`${assignment.role}-${assignment.scope_type}-${assignment.scope_id}`" class="text-xs text-slate-600">
                  {{ ROLE_LABELS[assignment.role] }} • {{ labelScope(assignment) }}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="border-slate-200">
        <CardHeader class="p-4 pb-2">
          <h3 class="flex items-center gap-2 font-bold text-slate-900"><Building2 class="h-4 w-4" /> Organizations</h3>
        </CardHeader>
        <CardContent class="space-y-3 p-4">
          <div class="flex justify-end">
            <Button size="sm" class="gap-2" @click="openCreateOrgModal"><Plus class="h-4 w-4" />Tambah</Button>
          </div>
          <div class="max-h-72 space-y-2 overflow-auto pr-1">
            <div v-for="item in organizations" :key="item.id" class="rounded-lg border border-slate-200 px-3 py-2">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <p class="text-sm font-semibold text-slate-900">{{ item.name }}</p>
                  <p class="text-xs text-slate-500">Branches: {{ item.branch_count || 0 }} | Users: {{ item.user_count || 0 }}</p>
                </div>
                <div class="flex gap-1">
                  <Button size="sm" variant="outline" @click="toggleOrganizationActive(item.id, item.is_active)">{{ item.is_active ? 'Off' : 'On' }}</Button>
                  <Button size="sm" variant="destructive" @click="deleteOrganization(item.id)">Hapus</Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>

    <section>
      <Card class="border-slate-200">
        <CardHeader class="p-4 pb-2">
          <div class="flex items-center justify-between gap-3">
            <h3 class="flex items-center gap-2 font-bold text-slate-900"><GitBranch class="h-4 w-4" /> Branches</h3>
            <Button size="sm" class="gap-2" @click="openCreateBranchModal"><Plus class="h-4 w-4" />Tambah Branch</Button>
          </div>
        </CardHeader>
        <CardContent class="p-4">
          <div class="max-h-72 space-y-2 overflow-auto pr-1">
            <div v-for="item in branches" :key="item.id" class="rounded-lg border border-slate-200 px-3 py-2">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <p class="text-sm font-semibold text-slate-900">{{ item.name }} ({{ item.code }})</p>
                  <p class="text-xs text-slate-500">{{ item.organization_name || item.organization_id }} | Users: {{ item.user_count || 0 }}</p>
                </div>
                <div class="flex gap-1">
                  <Button size="sm" variant="outline" @click="toggleBranchActive(item.id, item.is_active)">{{ item.is_active ? 'Off' : 'On' }}</Button>
                  <Button size="sm" variant="destructive" @click="deleteBranch(item.id)">Hapus</Button>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>
  </div>

  <div v-if="showCreateUserModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
      <h3 class="text-lg font-bold text-slate-900">Create User</h3>
      <div class="mt-3 grid grid-cols-1 gap-2">
        <Input v-model="userForm.username" placeholder="Username" />
        <Input v-model="userForm.password" type="password" placeholder="Password" />
        <Input v-model="userForm.email" placeholder="Email" />
        <Input v-model="userForm.first_name" placeholder="First Name" />
        <Input v-model="userForm.last_name" placeholder="Last Name" />
      </div>

      <div class="mt-4 rounded-lg border p-3">
        <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Initial Assignments</p>
        <div class="mt-2 grid grid-cols-1 gap-2">
          <select v-model="assignmentDraft.role" class="h-10 rounded-md border px-3 text-sm">
            <option v-for="id in (Object.keys(ROLE_LABELS) as RoleId[])" :key="id" :value="id">{{ ROLE_LABELS[id] }}</option>
          </select>
          <select v-model="assignmentDraft.scope_type" class="h-10 rounded-md border px-3 text-sm">
            <option value="GLOBAL">GLOBAL</option>
            <option value="ORGANIZATION">ORGANIZATION</option>
            <option value="BRANCH">BRANCH</option>
          </select>
          <select v-if="assignmentDraft.scope_type === 'ORGANIZATION'" v-model="assignmentDraft.scope_id" class="h-10 rounded-md border px-3 text-sm">
            <option :value="null">Pilih Organization</option>
            <option v-for="org in organizations" :key="org.id" :value="org.id">{{ org.name }}</option>
          </select>
          <select v-if="assignmentDraft.scope_type === 'BRANCH'" v-model="assignmentDraft.organization_id" class="h-10 rounded-md border px-3 text-sm">
            <option :value="null">Pilih Organization</option>
            <option v-for="org in organizations" :key="org.id" :value="org.id">{{ org.name }}</option>
          </select>
          <select v-if="assignmentDraft.scope_type === 'BRANCH'" v-model="assignmentDraft.scope_id" :disabled="!assignmentDraft.organization_id" class="h-10 rounded-md border px-3 text-sm disabled:cursor-not-allowed disabled:bg-slate-100">
            <option :value="null">Pilih Branch</option>
            <option v-for="branch in availableBranchesForDraft" :key="branch.id" :value="branch.id">{{ branch.name }} ({{ branch.code }})</option>
          </select>
          <Button variant="outline" class="gap-2" @click="addAssignment(newUserAssignments)"><Plus class="h-4 w-4" />Tambah Assignment</Button>
        </div>

        <div class="mt-2 space-y-1">
          <div v-for="(item, idx) in newUserAssignments" :key="`${item.role}-${item.scope_type}-${idx}`" class="flex items-center justify-between rounded border border-slate-200 px-2 py-1 text-sm">
            <span>{{ ROLE_LABELS[item.role] }} • {{ labelScope(item) }}</span>
            <button class="text-xs font-semibold text-rose-600" @click="removeAssignment(newUserAssignments, idx)">Hapus</button>
          </div>
          <p v-if="assignmentError" class="text-xs font-semibold text-rose-600">{{ assignmentError }}</p>
        </div>
      </div>

      <div class="mt-4 flex justify-end gap-2">
        <Button variant="outline" @click="showCreateUserModal = false">Batal</Button>
        <Button class="gap-2" @click="createUser"><Save class="h-4 w-4" />Simpan</Button>
      </div>
    </div>
  </div>

  <div v-if="showAssignAccessModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
      <h3 class="text-lg font-bold text-slate-900">Edit Scoped Access - {{ selectedUser?.username }}</h3>

      <div class="mt-3 grid grid-cols-1 gap-2">
        <select v-model="assignmentDraft.role" class="h-10 rounded-md border px-3 text-sm">
          <option v-for="id in (Object.keys(ROLE_LABELS) as RoleId[])" :key="id" :value="id">{{ ROLE_LABELS[id] }}</option>
        </select>
        <select v-model="assignmentDraft.scope_type" class="h-10 rounded-md border px-3 text-sm">
          <option value="GLOBAL">GLOBAL</option>
          <option value="ORGANIZATION">ORGANIZATION</option>
          <option value="BRANCH">BRANCH</option>
        </select>
        <select v-if="assignmentDraft.scope_type === 'ORGANIZATION'" v-model="assignmentDraft.scope_id" class="h-10 rounded-md border px-3 text-sm">
          <option :value="null">Pilih Organization</option>
          <option v-for="org in organizations" :key="org.id" :value="org.id">{{ org.name }}</option>
        </select>
        <select v-if="assignmentDraft.scope_type === 'BRANCH'" v-model="assignmentDraft.organization_id" class="h-10 rounded-md border px-3 text-sm">
          <option :value="null">Pilih Organization</option>
          <option v-for="org in organizations" :key="org.id" :value="org.id">{{ org.name }}</option>
        </select>
        <select v-if="assignmentDraft.scope_type === 'BRANCH'" v-model="assignmentDraft.scope_id" :disabled="!assignmentDraft.organization_id" class="h-10 rounded-md border px-3 text-sm disabled:cursor-not-allowed disabled:bg-slate-100">
          <option :value="null">Pilih Branch</option>
          <option v-for="branch in availableBranchesForDraft" :key="branch.id" :value="branch.id">{{ branch.name }} ({{ branch.code }})</option>
        </select>
        <Button variant="outline" class="gap-2" @click="addAssignment(accessAssignments)"><Plus class="h-4 w-4" />Tambah Assignment</Button>
      </div>

      <div class="mt-3 max-h-56 space-y-1 overflow-auto pr-1">
        <div v-for="(item, idx) in accessAssignments" :key="`${item.role}-${item.scope_type}-${idx}`" class="flex items-center justify-between rounded border border-slate-200 px-2 py-1 text-sm">
          <span>{{ ROLE_LABELS[item.role] }} • {{ labelScope(item) }}</span>
          <button class="text-xs font-semibold text-rose-600" @click="removeAssignment(accessAssignments, idx)">Hapus</button>
        </div>
        <p v-if="assignmentError" class="text-xs font-semibold text-rose-600">{{ assignmentError }}</p>
      </div>

      <div class="mt-4 flex justify-end gap-2">
        <Button variant="outline" @click="showAssignAccessModal = false">Batal</Button>
        <Button class="gap-2" @click="saveAssignments"><Save class="h-4 w-4" />Simpan</Button>
      </div>
    </div>
  </div>

  <div v-if="showCreateOrgModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
      <h3 class="text-lg font-bold text-slate-900">Create Organization</h3>
      <div class="mt-3 grid grid-cols-1 gap-2">
        <Input v-model="orgForm.name" placeholder="Nama Organization" />
      </div>
      <div class="mt-4 flex justify-end gap-2">
        <Button variant="outline" @click="showCreateOrgModal = false">Batal</Button>
        <Button class="gap-2" @click="createOrganization"><Save class="h-4 w-4" />Simpan</Button>
      </div>
    </div>
  </div>

  <div v-if="showCreateBranchModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
    <div class="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl">
      <h3 class="text-lg font-bold text-slate-900">Create Branch</h3>
      <div class="mt-3 grid grid-cols-1 gap-2">
        <select v-model.number="branchForm.organization_id" class="h-10 rounded-md border px-3 text-sm">
          <option :value="null">Pilih Organization</option>
          <option v-for="org in organizations" :key="org.id" :value="org.id">{{ org.name }}</option>
        </select>
        <Input v-model="branchForm.name" placeholder="Nama Branch" />
        <Input v-model="branchForm.code" placeholder="Kode Branch" />
      </div>
      <div class="mt-4 flex justify-end gap-2">
        <Button variant="outline" @click="showCreateBranchModal = false">Batal</Button>
        <Button class="gap-2" @click="createBranch"><Save class="h-4 w-4" />Simpan</Button>
      </div>
    </div>
  </div>
</template>
