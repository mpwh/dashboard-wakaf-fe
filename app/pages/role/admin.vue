<script setup lang="ts">
import ComingSoonRolePanel from '~/components/auth/ComingSoonRolePanel.vue'

definePageMeta({
  allowedRoles: ['super_admin', 'admin']
})
</script>

<template>
  <ComingSoonRolePanel
    title="Menu Admin"
    description="Halaman ini disiapkan untuk fitur-fitur administratif level organisasi."
  />
</template>
