<script setup lang="ts">
import { MANAGEMENT_ROLES } from '~/lib/rbac'

definePageMeta({ layout: 'default', allowedRoles: MANAGEMENT_ROLES })
await navigateTo('/akad')
</script>

<template>
  <div class="p-6 text-sm text-slate-500">Mengalihkan ke menu Akad...</div>
</template>
