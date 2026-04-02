<script setup lang="ts">
definePageMeta({ layout: 'default' })
useHead({ title: 'Log Audit – Wakaf Produktif' })

// Audit logs are read-only, so no create page is needed
// Redirect to list
const router = useRouter()
router.push('/audit-logs/list')
</script>

<template>
	<div class="p-6 text-sm text-slate-500">Mengalihkan ke daftar log audit...</div>
</template>
