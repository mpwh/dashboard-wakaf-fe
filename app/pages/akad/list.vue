<script setup lang="ts">
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'

definePageMeta({ layout: 'default', allowedRoles: ADMIN_ONLY_ROLES })
await navigateTo('/akad')
</script>

<template>
  <div class="p-6 text-sm text-slate-500">Mengalihkan ke menu Akad...</div>
</template>
