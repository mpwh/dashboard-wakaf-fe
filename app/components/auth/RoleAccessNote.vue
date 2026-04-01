<script setup lang="ts">
import type { RoleId } from '~/lib/rbac'
import { formatRoleList } from '~/lib/rbac'

const props = defineProps<{
  roles: RoleId[]
}>()

const roleText = computed(() => formatRoleList(props.roles))
</script>

<template>
  <div class="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
    <span class="text-[10px] uppercase tracking-wider text-emerald-700">Akses role:</span>
    <span>{{ roleText }}</span>
  </div>
</template>
