<script setup lang="ts">
import ComingSoonRolePanel from '~/components/auth/ComingSoonRolePanel.vue'

definePageMeta({
  allowedRoles: ['super_admin', 'admin', 'nazhir']
})
</script>

<template>
  <ComingSoonRolePanel
    title="Menu Nazhir"
    description="Halaman ini disiapkan untuk operasional pengelolaan wakaf oleh nazhir."
  />
</template>
