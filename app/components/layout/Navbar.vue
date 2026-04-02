<script setup lang="ts">
import { Search, Bell, PanelLeftClose, PanelLeftOpen, Menu } from 'lucide-vue-next'
import RoleSwitcher from '~/components/layout/RoleSwitcher.vue'

const isCollapsed = useState<boolean>('sidebar.collapsed', () => false)
const isMobileOpen = useState<boolean>('sidebar.mobileOpen', () => false)
</script>

<template>
  <header class="sticky top-0 z-30 flex h-20 items-center gap-4 border-b bg-background/60 px-6 backdrop-blur-xl">

    <!-- Mobile hamburger -->
    <button
      class="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-200 hover:text-emerald-700 lg:hidden"
      @click="isMobileOpen = true"
    >
      <Menu class="h-5 w-5" />
    </button>

    <!-- Desktop sidebar toggle -->
    <button
      class="hidden h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-emerald-200 hover:text-emerald-700 lg:inline-flex"
      @click="isCollapsed = !isCollapsed"
    >
      <PanelLeftOpen v-if="isCollapsed" class="h-5 w-5" />
      <PanelLeftClose v-else class="h-5 w-5" />
    </button>

    <!-- Search Bar -->
    <div class="flex flex-1 items-center max-w-md">
      <div class="relative w-full group">
        <Search class="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-primary" />
        <input
          type="search"
          placeholder="Cari aset, kode, atau wakif..."
          class="w-full rounded-xl border bg-muted/30 pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all duration-200"
        />
      </div>
    </div>

    <!-- Right Side -->
    <div class="flex items-center gap-3 ml-auto">

      <!-- Notifications -->
      <button class="relative rounded-xl p-2.5 text-muted-foreground hover:bg-primary/5 hover:text-primary transition-all duration-200">
        <Bell class="h-5 w-5" />
        <span class="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-destructive border-2 border-background" />
      </button>

      <div class="h-8 w-px bg-border/50" />

      <!-- Role Switcher – single scope indicator in navbar -->
      <RoleSwitcher />
    </div>
  </header>
</template>
