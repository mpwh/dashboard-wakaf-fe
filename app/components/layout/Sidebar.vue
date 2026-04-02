<script setup lang="ts">
import {
  LayoutDashboard,
  Shield,
  Briefcase,
  Boxes,
  HandCoins,
  HeartHandshake,
  Search,
  Settings,
  SwatchBook,
  FileStack,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  LogOut,
  FolderHeart,
  LineChart,
  Users,
  MapPin,
  FileBarChart,
  PackageCheck,
  BookOpen,
  ClipboardList,
  Layers,
  SplitSquareVertical,
  Calculator,
} from 'lucide-vue-next'
import type { RoleId } from '~/lib/rbac'
import {
  DASHBOARD_ROLES,
  SUPER_ADMIN_ONLY_ROLES,
  formatRoleList,
} from '~/lib/rbac'
import RoleSwitcher from '~/components/layout/RoleSwitcher.vue'

const isCollapsed = useState<boolean>('sidebar.collapsed', () => false)
const isMobileOpen = useState<boolean>('sidebar.mobileOpen', () => false)
const auth = useAuth()
const route = useRoute()
const menuQuery = ref('')
const hideAllMenus = false
const assignedScopes = computed(() => auth?.assignedScopes?.value ?? [])
const activeScopeLevel = computed(() => auth?.activeScope?.value?.level ?? null)

const orgBranchCount = computed(() => {
  const branchIds = new Set(
    assignedScopes.value
      .filter(scope => scope.level === 'branch' && scope.branchId)
      .map(scope => scope.branchId as string)
  )
  return branchIds.size
})

const shouldShowOrgBranchInfo = computed(() => {
  return activeScopeLevel.value === 'org' && orgBranchCount.value > 0
})

// ─── Nav Items ─────────────────────────────────────────────────────────────────
const navItems = [
  { name: 'Dashboard',           icon: LayoutDashboard, path: '/',                    section: 'utama',      allowedRoles: DASHBOARD_ROLES,                                           isEnabled: true },
  { name: 'Control Panel',       icon: Shield,          path: '/super-admin',          section: 'utama',      allowedRoles: SUPER_ADMIN_ONLY_ROLES,                                    isEnabled: true },
  { name: 'Menu Akad',           icon: FolderHeart,     path: '/akad',                 section: 'workspace',  allowedRoles: ['super_admin', 'admin', 'nazhir'] as RoleId[],            isEnabled: true },
  { name: 'Menu Admin',          icon: Shield,          path: '/role/admin',           section: 'workspace',  allowedRoles: ['super_admin', 'admin'] as RoleId[],                      isEnabled: true },
  { name: 'Manajemen Aset',      icon: Boxes,           path: '/mauquf/list',          section: 'workspace',  allowedRoles: ['super_admin', 'admin', 'nazhir'] as RoleId[],            isEnabled: true },
  { name: 'Wakaf Produktif',     icon: LineChart,       path: '/productive-waqf/list', section: 'workspace',  allowedRoles: ['super_admin', 'admin', 'nazhir'] as RoleId[],            isEnabled: true },
  { name: 'Pengaturan',          icon: Settings,        path: '/settings',             section: 'referensi',  allowedRoles: ['super_admin', 'admin'] as RoleId[],                      isEnabled: true },
  { name: 'Design System',       icon: SwatchBook,      path: '/design-system',        section: 'referensi',  allowedRoles: ['super_admin', 'admin'] as RoleId[],                      isEnabled: true },
  { name: 'ERD Cheat Sheet',     icon: FileStack,       path: '/erd-cheat-sheet',      section: 'referensi',  allowedRoles: ['super_admin', 'admin'] as RoleId[],                      isEnabled: true },
]

// Stakeholder submenu
const stakeholderSubItems = [
  { name: 'Nazhir',           icon: Briefcase,      path: '/nazhir/list',       allowedRoles: ['super_admin', 'admin', 'nazhir'] as RoleId[] },
  { name: 'Wakif',            icon: HandCoins,      path: '/wakif/list',        allowedRoles: ['super_admin', 'admin', 'nazhir', 'wakif'] as RoleId[] },
  { name: "Mauquf 'Alaih",   icon: HeartHandshake, path: '/mauquf-alaih/list', allowedRoles: ['super_admin', 'admin', 'nazhir', 'mauquf_alaih'] as RoleId[] },
  { name: 'Wilayah Kerja',   icon: MapPin,          path: '/work-areas/list',   allowedRoles: ['super_admin', 'admin'] as RoleId[] },
]

const isStakeholderOpen = ref(true)

// Productive Waqf modules submenu
const productiveWaqfSubItems = [
  { name: 'Laporan Keuangan',    icon: FileBarChart,        path: '/financial-reports/list',     allowedRoles: ['super_admin', 'admin', 'nazhir'] as RoleId[] },
  { name: 'Keputusan Alokasi Laba', icon: Calculator,       path: '/profit-allocation-decisions/list', allowedRoles: ['super_admin', 'admin', 'nazhir'] as RoleId[] },
  { name: 'Batch Distribusi',    icon: PackageCheck,        path: '/distribution-batches/list',  allowedRoles: ['super_admin', 'admin', 'nazhir'] as RoleId[] },
  { name: 'Distribusi Manfaat',  icon: SplitSquareVertical, path: '/benefit-distributions/list', allowedRoles: ['super_admin', 'admin', 'nazhir', 'mauquf_alaih'] as RoleId[] },
  { name: 'Buku Besar Dana',     icon: BookOpen,            path: '/fund-ledgers/list',          allowedRoles: ['super_admin', 'admin', 'nazhir'] as RoleId[] },
  { name: 'Log Audit',           icon: ClipboardList,       path: '/audit-logs/list',            allowedRoles: ['super_admin', 'admin'] as RoleId[] },
]

const masterAssetSubItems = [
  { name: 'Asset Category', icon: Layers, path: '/master-assets/categories/list', allowedRoles: ['super_admin', 'admin'] as RoleId[] },
  { name: 'Asset Type', icon: SplitSquareVertical, path: '/master-assets/types/list', allowedRoles: ['super_admin', 'admin'] as RoleId[] },
  { name: 'Asset Item', icon: Boxes, path: '/master-assets/items/list', allowedRoles: ['super_admin', 'admin'] as RoleId[] },
]

const isProductiveWaqfOpen = ref(false)
const activeScope = computed(() => auth?.activeScope?.value ?? null)
const isMasterAssetOpen = ref(true)

// ─── Role → allowed paths ──────────────────────────────────────────────────────
const ALL_PRODUCTIVE_PATHS = ['/financial-reports/list', '/profit-allocation-decisions/list', '/distribution-batches/list', '/benefit-distributions/list', '/fund-ledgers/list', '/audit-logs/list']
const ALL_STAKEHOLDER_PATHS = ['/nazhir/list', '/wakif/list', '/mauquf-alaih/list', '/work-areas/list']
const ALL_MASTER_ASSET_PATHS = ['/master-assets/categories/list', '/master-assets/types/list', '/master-assets/items/list']

const roleMenuMap: Record<RoleId, string[]> = {
  super_admin: ['/', '/super-admin', '/akad', '/role/admin', '/mauquf/list', '/productive-waqf/list', '/settings', '/design-system', '/erd-cheat-sheet', ...ALL_STAKEHOLDER_PATHS, ...ALL_PRODUCTIVE_PATHS, ...ALL_MASTER_ASSET_PATHS],
  admin:       ['/', '/akad', '/role/admin', '/mauquf/list', '/productive-waqf/list', '/settings', '/design-system', '/erd-cheat-sheet', ...ALL_STAKEHOLDER_PATHS, ...ALL_PRODUCTIVE_PATHS, ...ALL_MASTER_ASSET_PATHS],
  nazhir:      ['/', '/nazhir/list', '/mauquf/list', '/productive-waqf/list', '/mauquf-alaih/list', '/financial-reports/list', '/profit-allocation-decisions/list', '/distribution-batches/list', '/benefit-distributions/list', '/fund-ledgers/list'],
  wakif:       ['/', '/wakif/list'],
  mauquf_alaih:['/', '/mauquf-alaih/list', '/benefit-distributions/list'],
}

const activeRole = computed(() => auth?.activeRole?.value ?? null)
const activeBadge = computed(() => activeScope.value?.badge ?? null)
const isWakafProduktifBadge = computed(() => activeBadge.value === 'Wakaf Produktif')
const isWakafPenggunaanBadge = computed(() =>
  activeBadge.value === 'Wakaf Pengguanaan' || activeBadge.value === 'Wakaf Penggunaan'
)
const isNazhirWakafProduktif = computed(() => activeRole.value === 'nazhir' && activeBadge.value === 'Wakaf Produktif')
const isNazhirWakafBerjalan = computed(() =>
  activeRole.value === 'nazhir' && (
    activeBadge.value === 'Wakaf Berjalan' ||
    activeBadge.value === 'Wakaf Bejalan' ||
    isWakafPenggunaanBadge.value
  )
)

const allowedPathsByRole = computed(() => {
  if (!activeRole.value) return []

  if (isNazhirWakafProduktif.value) {
    return [
      '/',
      '/akad',
      '/mauquf/list',
      '/wakif/list',
      '/mauquf-alaih/list',
      '/productive-waqf/list',
      ...ALL_PRODUCTIVE_PATHS,
    ]
  }

  if (isNazhirWakafBerjalan.value) {
    return [
      '/',
      '/akad',
      '/mauquf/list',
      '/wakif/list',
      '/mauquf-alaih/list',
    ]
  }

  let paths = roleMenuMap[activeRole.value]
  if (activeBadge.value !== 'Wakaf Produktif') {
    paths = paths.filter(p => !ALL_PRODUCTIVE_PATHS.includes(p) && p !== '/productive-waqf/list')
  }
  return paths
})

const visibleStakeholderItems = computed(() =>
  hideAllMenus
    ? []
    : stakeholderSubItems.filter(i => auth.canAccess(i.allowedRoles) && allowedPathsByRole.value.includes(i.path))
)
const isStakeholderGroupVisible = computed(() => visibleStakeholderItems.value.length > 0)

const visibleProductiveWaqfItems = computed(() =>
  hideAllMenus
    ? []
    : productiveWaqfSubItems.filter(i => auth.canAccess(i.allowedRoles) && allowedPathsByRole.value.includes(i.path))
)
const isProductiveWaqfGroupVisible = computed(() => visibleProductiveWaqfItems.value.length > 0)

const visibleMasterAssetItems = computed(() =>
  hideAllMenus
    ? []
    : masterAssetSubItems.filter(i => auth.canAccess(i.allowedRoles) && allowedPathsByRole.value.includes(i.path))
)
const isMasterAssetGroupVisible = computed(() => visibleMasterAssetItems.value.length > 0)

const visibleNavItems = computed(() =>
  hideAllMenus
    ? []
    : navItems.filter(
        item => item.isEnabled && allowedPathsByRole.value.includes(item.path) && auth.canAccess(item.allowedRoles)
      )
)

const filteredNavItems = computed(() => {
  const keyword = menuQuery.value.trim().toLowerCase()
  if (!keyword) return visibleNavItems.value
  return visibleNavItems.value.filter(item => item.name.toLowerCase().includes(keyword))
})

const navSections = computed(() => {
  const sectionMeta = [
    { key: 'utama', title: 'Utama' },
    { key: 'workspace', title: 'Workspace' },
    { key: 'referensi', title: 'Referensi' },
  ]
  return sectionMeta
    .map(section => ({ ...section, items: filteredNavItems.value.filter(item => item.section === section.key) }))
    .filter(section => section.items.length > 0)
})

// ─── User card ──────────────────────────────────────────────────────────────────
const currentUserName = computed(() => auth?.fullName?.value || 'Unknown User')

const handleLogout = async () => {
  isMobileOpen.value = false
  await auth.logout()
  await navigateTo('/login')
}

watch(
  () => route.fullPath,
  () => {
    isMobileOpen.value = false
    menuQuery.value = ''
  }
)
</script>

<template>
  <div v-if="isMobileOpen" class="fixed inset-0 z-30 bg-slate-900/40 lg:hidden" @click="isMobileOpen = false" />

  <aside
    :class="[
      'fixed left-0 top-0 z-40 h-screen border-r bg-card/90 backdrop-blur-xl transition-all duration-300 ease-in-out',
      isCollapsed ? 'w-20' : 'w-64',
      isMobileOpen ? 'translate-x-0' : '-translate-x-full',
      'lg:translate-x-0'
    ]"
  >
    <div class="flex h-full flex-col">

      <!-- ── Logo ──────────────────────────────────────────────────────── -->
      <div class="flex h-20 items-center px-6">
        <div class="flex items-center gap-3 overflow-hidden">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <span class="font-bold text-lg">W</span>
          </div>
          <div v-if="!isCollapsed" class="flex flex-col whitespace-nowrap overflow-hidden">
            <span class="font-bold text-lg tracking-tight text-foreground leading-none">Wakaf</span>
            <span class="text-[10px] font-bold uppercase tracking-[0.2em] text-primary/80">Bilistiwa</span>
          </div>
        </div>
      </div>


      <!-- ── Navigation ────────────────────────────────────────────────── -->
      <div class="flex-1 min-h-0 overflow-hidden pt-2">
        <div v-if="!isCollapsed" class="px-3 pb-4">
          <div class="relative">
            <Search class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              v-model="menuQuery"
              type="text"
              placeholder="Cari menu..."
              class="h-10 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs font-semibold text-slate-600 outline-none transition focus:border-emerald-400"
            />
          </div>
          <div
            v-if="shouldShowOrgBranchInfo"
            class="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-800"
          >
            Cakupan organisasi: {{ orgBranchCount }} cabang
          </div>
        </div>

        <nav class="h-full min-h-0 space-y-4 overflow-y-auto px-3 pb-12">
          <div v-for="section in navSections" :key="section.key" class="space-y-1.5">
            <p v-if="!isCollapsed" class="px-2 pb-1 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
              {{ section.title }}
            </p>

            <NuxtLink
              v-for="item in section.items"
              :key="item.path"
              :to="item.path"
              :title="`${item.name} • ${formatRoleList(item.allowedRoles as RoleId[])}`"
              class="flex items-center gap-3 rounded-xl px-4 py-3 text-muted-foreground transition-all duration-200 hover:bg-primary/5 hover:text-primary group"
              active-class="bg-primary/10 text-primary !font-semibold shadow-sm"
            >
              <component :is="item.icon" class="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
              <span v-if="!isCollapsed" class="text-sm font-medium">{{ item.name }}</span>
            </NuxtLink>

            <!-- Stakeholder collapsible group (inside 'workspace' section) -->
            <template v-if="section.key === 'workspace' && isStakeholderGroupVisible">
              <button
                @click="isStakeholderOpen = !isStakeholderOpen"
                class="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-muted-foreground transition-all duration-200 hover:bg-primary/5 hover:text-primary group"
              >
                <Users class="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
                <span v-if="!isCollapsed" class="flex-1 text-left text-sm font-medium">Stakeholder</span>
                <ChevronDown
                  v-if="!isCollapsed"
                  :class="['h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200', isStakeholderOpen ? 'rotate-180' : '']"
                />
              </button>
              <div v-if="isStakeholderOpen" class="ml-3 space-y-0.5 border-l-2 border-primary/10 pl-2">
                <NuxtLink
                  v-for="sub in visibleStakeholderItems"
                  :key="sub.path"
                  :to="sub.path"
                  :title="sub.name"
                  class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-muted-foreground transition-all duration-200 hover:bg-primary/5 hover:text-primary group"
                  active-class="bg-primary/10 text-primary !font-semibold shadow-sm"
                >
                  <component :is="sub.icon" class="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span v-if="!isCollapsed" class="text-sm font-medium">{{ sub.name }}</span>
                </NuxtLink>
              </div>
            </template>

            <!-- Productive Waqf collapsible group (inside 'workspace' section) -->
            <template v-if="section.key === 'workspace' && isProductiveWaqfGroupVisible">
              <button
                @click="isProductiveWaqfOpen = !isProductiveWaqfOpen"
                class="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-muted-foreground transition-all duration-200 hover:bg-primary/5 hover:text-primary group"
              >
                <LineChart class="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
                <span v-if="!isCollapsed" class="flex-1 text-left text-sm font-medium">Laporan & Distribusi</span>
                <ChevronDown
                  v-if="!isCollapsed"
                  :class="['h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200', isProductiveWaqfOpen ? 'rotate-180' : '']"
                />
              </button>
              <div v-if="isProductiveWaqfOpen" class="ml-3 space-y-0.5 border-l-2 border-primary/10 pl-2">
                <NuxtLink
                  v-for="sub in visibleProductiveWaqfItems"
                  :key="sub.path"
                  :to="sub.path"
                  :title="sub.name"
                  class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-muted-foreground transition-all duration-200 hover:bg-primary/5 hover:text-primary group"
                  active-class="bg-primary/10 text-primary !font-semibold shadow-sm"
                >
                  <component :is="sub.icon" class="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span v-if="!isCollapsed" class="text-sm font-medium">{{ sub.name }}</span>
                </NuxtLink>
              </div>
            </template>

            <template v-if="section.key === 'workspace' && isMasterAssetGroupVisible">
              <button
                @click="isMasterAssetOpen = !isMasterAssetOpen"
                class="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-muted-foreground transition-all duration-200 hover:bg-primary/5 hover:text-primary group"
              >
                <Layers class="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
                <span v-if="!isCollapsed" class="flex-1 text-left text-sm font-medium">Master Data Aset</span>
                <ChevronDown
                  v-if="!isCollapsed"
                  :class="['h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200', isMasterAssetOpen ? 'rotate-180' : '']"
                />
              </button>
              <div v-if="isMasterAssetOpen" class="ml-3 space-y-0.5 border-l-2 border-primary/10 pl-2">
                <NuxtLink
                  v-for="sub in visibleMasterAssetItems"
                  :key="sub.path"
                  :to="sub.path"
                  :title="sub.name"
                  class="flex items-center gap-3 rounded-xl px-3 py-2.5 text-muted-foreground transition-all duration-200 hover:bg-primary/5 hover:text-primary group"
                  active-class="bg-primary/10 text-primary !font-semibold shadow-sm"
                >
                  <component :is="sub.icon" class="h-4 w-4 shrink-0 transition-transform group-hover:scale-110" />
                  <span v-if="!isCollapsed" class="text-sm font-medium">{{ sub.name }}</span>
                </NuxtLink>
              </div>
            </template>
          </div>

          <div v-if="navSections.length === 0" class="rounded-xl border border-dashed border-slate-300 px-3 py-4 text-center text-xs font-semibold text-slate-500">
            Tidak ada menu sesuai pencarian.
          </div>
        </nav>
      </div>

      <!-- ── Bottom Actions ────────────────────────────────────────────── -->
      <div class="border-t border-dashed p-3 space-y-1.5">
        <button
          @click="isCollapsed = !isCollapsed"
          class="hidden w-full items-center gap-3 rounded-xl px-4 py-3 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground lg:flex"
        >
          <component :is="isCollapsed ? ChevronRight : ChevronLeft" class="h-5 w-5 shrink-0" />
          <span v-if="!isCollapsed" class="text-sm font-medium">Sembunyikan</span>
        </button>
      </div>

      <!-- ── User Profile Card ──────────────────────────────────────────── -->
      <div class="p-3 mt-auto">

        <!-- EXPANDED state -->
        <div v-if="!isCollapsed" class="flex flex-col gap-2 rounded-2xl bg-muted/30 border border-border/50 p-3">
          <!-- Avatar row + logout -->
          <div class="flex items-center gap-2.5">
            <div class="h-8 w-8 shrink-0 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20">
              <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" class="w-7 h-7" />
            </div>
            <span class="text-sm font-bold truncate text-foreground flex-1">{{ currentUserName }}</span>
            <button
              class="shrink-0 p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
              title="Keluar"
              @click="handleLogout"
            >
              <LogOut class="h-3.5 w-3.5" />
            </button>
          </div>
          <!-- Role Switcher – inline full-width, dropdown opens upward -->
          <RoleSwitcher :inline="true" />
        </div>

        <!-- COLLAPSED state -->
        <div v-else class="flex flex-col items-center gap-2">
          <!-- Avatar -->
          <div class="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" class="w-7 h-7" />
          </div>
          <!-- Role Switcher – compact icon-only, dropdown opens to the right -->
          <RoleSwitcher :compact="true" />
          <!-- Logout -->
          <button
            class="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
            title="Keluar"
            @click="handleLogout"
          >
            <LogOut class="h-3.5 w-3.5" />
          </button>
        </div>

      </div>

    </div>
  </aside>
</template>
