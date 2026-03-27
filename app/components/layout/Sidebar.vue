<script setup lang="ts">
import { 
  LayoutDashboard, 
  Shield,
  Briefcase,
  HandCoins,
  HeartHandshake,
  Settings,
  SwatchBook,
  FileStack,
  ChevronLeft, 
  ChevronRight,
  LogOut
} from 'lucide-vue-next'
import type { RoleId } from '~/lib/rbac'
import {
  DASHBOARD_ROLES,
  ROLE_LABELS,
  SUPER_ADMIN_ONLY_ROLES,
  formatRoleList,
} from '~/lib/rbac'

const isCollapsed = useState<boolean>('sidebar.collapsed', () => false)
const isMobileOpen = useState<boolean>('sidebar.mobileOpen', () => false)
const auth = useAuth()
const route = useRoute()

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/', allowedRoles: DASHBOARD_ROLES, isEnabled: true },
  { name: 'Control Panel', icon: Shield, path: '/super-admin', allowedRoles: SUPER_ADMIN_ONLY_ROLES, isEnabled: true },
  { name: 'Menu Admin', icon: Shield, path: '/role/admin', allowedRoles: ['super_admin', 'admin'], isEnabled: true },
  { name: 'Menu Nazhir', icon: Briefcase, path: '/role/nazhir', allowedRoles: ['super_admin', 'admin', 'nazhir'], isEnabled: true },
  { name: 'Menu Wakif', icon: HandCoins, path: '/role/wakif', allowedRoles: ['super_admin', 'admin', 'wakif'], isEnabled: true },
  { name: "Menu Mauquf 'alaih", icon: HeartHandshake, path: '/role/mauquf-alaih', allowedRoles: ['super_admin', 'admin', 'nazhir', 'mauquf_alaih'], isEnabled: true },
  { name: 'Pengaturan', icon: Settings, path: '/settings', allowedRoles: ['super_admin', 'admin'], isEnabled: true },
  { name: 'Design System', icon: SwatchBook, path: '/design-system', allowedRoles: ['super_admin', 'admin'], isEnabled: true },
  { name: 'ERD Cheat Sheet', icon: FileStack, path: '/erd-cheat-sheet', allowedRoles: ['super_admin', 'admin'], isEnabled: true },
]

const roleMenuMap: Record<RoleId, string[]> = {
  super_admin: ['/', '/super-admin', '/role/admin', '/role/nazhir', '/role/wakif', '/role/mauquf-alaih', '/settings', '/design-system', '/erd-cheat-sheet'],
  admin: ['/', '/role/admin', '/role/nazhir', '/role/wakif', '/role/mauquf-alaih', '/settings', '/design-system', '/erd-cheat-sheet'],
  nazhir: ['/', '/role/nazhir', '/role/mauquf-alaih'],
  wakif: ['/', '/role/wakif'],
  mauquf_alaih: ['/', '/role/mauquf-alaih'],
}

const activeRole = computed(() => auth.activeRole.value)
const canSwitchRole = computed(() => (auth.user.value?.roles?.length || 0) > 1)
const roleOptions = computed(() => (auth.user.value?.roles || []).map(role => ({ value: role, label: ROLE_LABELS[role] })))
const allowedPathsByRole = computed(() => {
  if (!activeRole.value) return []
  return roleMenuMap[activeRole.value]
})

const visibleNavItems = computed(() =>
  navItems.filter(
    item => item.isEnabled && allowedPathsByRole.value.includes(item.path) && auth.canAccess(item.allowedRoles as RoleId[])
  )
)

const currentUserName = computed(() => auth.fullName.value || 'Unknown User')
const currentPrimaryRole = computed(() => activeRole.value || 'no_role')

const onRoleChange = async (event: Event) => {
  const target = event.target as HTMLSelectElement
  const role = target.value as RoleId
  auth.switchActiveRole(role)
  await navigateTo(auth.defaultRoute.value)
}

const handleLogout = async () => {
  isMobileOpen.value = false
  await auth.logout()
  await navigateTo('/login')
}

watch(
  () => route.fullPath,
  () => {
    isMobileOpen.value = false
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
      <!-- Logo -->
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

      <!-- Navigation -->
      <nav class="flex-1 space-y-1.5 px-3 py-6">
        <NuxtLink
          v-for="item in visibleNavItems"
          :key="item.path"
          :to="item.path"
          :title="`${item.name} • ${formatRoleList(item.allowedRoles as RoleId[])}`"
          class="flex items-center gap-3 rounded-xl px-4 py-3 text-muted-foreground transition-all duration-200 hover:bg-primary/5 hover:text-primary group"
          active-class="bg-primary/10 text-primary !font-semibold shadow-sm"
        >
          <component :is="item.icon" class="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
          <span v-if="!isCollapsed" class="text-sm font-medium">{{ item.name }}</span>
        </NuxtLink>
      </nav>

      <!-- Bottom Actions -->
      <div class="border-t border-dashed p-3 space-y-1.5">
        <button 
          @click="isCollapsed = !isCollapsed"
          class="hidden w-full items-center gap-3 rounded-xl px-4 py-3 text-muted-foreground transition-all hover:bg-accent hover:text-accent-foreground lg:flex"
        >
          <component :is="isCollapsed ? ChevronRight : ChevronLeft" class="h-5 w-5 shrink-0" />
          <span v-if="!isCollapsed" class="text-sm font-medium">Sembunyikan</span>
        </button>
      </div>

      <!-- User Profile -->
      <div class="p-4 mt-auto">
        <div :class="['flex items-center gap-3 p-3 rounded-2xl bg-muted/30 border border-border/50', isCollapsed ? 'justify-center' : '']">
          <div class="h-10 w-10 shrink-0 rounded-xl bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="User" class="w-8 h-8" />
          </div>
          <div v-if="!isCollapsed" class="flex flex-col min-w-0 flex-1">
            <span class="text-sm font-bold truncate text-foreground">{{ currentUserName }}</span>
            <span class="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{{ currentPrimaryRole }}</span>
            <select
              v-if="canSwitchRole"
              :value="activeRole || ''"
              class="mt-2 h-7 rounded-lg border border-slate-200 bg-white px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-600 outline-none transition focus:border-emerald-400"
              @change="onRoleChange"
            >
              <option v-for="item in roleOptions" :key="item.value" :value="item.value">
                {{ item.label }}
              </option>
            </select>
          </div>
          <button v-if="!isCollapsed" class="ml-auto p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all" @click="handleLogout">
            <LogOut class="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  </aside>
</template>

