<script setup lang="ts">
import Sidebar from '~/components/layout/Sidebar.vue'
import Navbar from '~/components/layout/Navbar.vue'
import DevRoleSwitcher from '~/components/dev/DevRoleSwitcher.vue'

const isCollapsed = useState<boolean>('sidebar.collapsed', () => false)
const isDev = import.meta.dev
</script>

<template>
  <div class="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(5,150,105,0.09),transparent_38%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.08),transparent_42%)] bg-background">
    <Sidebar />
    
    <div
      :class="[
        'transition-all duration-300 ease-in-out',
        isCollapsed ? 'lg:pl-20' : 'lg:pl-64'
      ]"
    >
      <Navbar />
      
      <main class="p-4 md:p-6">
        <div class="mx-auto max-w-7xl">
          <slot />
        </div>
      </main>
    </div>

    <!-- Dev-only floating role switcher panel -->
    <DevRoleSwitcher v-if="isDev" />
  </div>
</template>

<style scoped>
/* Any layout specific styles */
</style>
