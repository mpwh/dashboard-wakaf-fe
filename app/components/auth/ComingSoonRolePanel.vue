<script setup lang="ts">
const props = defineProps<{
  title: string
  description: string
}>()
</script>

<template>
  <section class="mx-auto max-w-3xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
    <p class="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Role Space</p>
    <h1 class="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">{{ props.title }}</h1>
    <p class="mt-3 text-sm text-slate-600">{{ props.description }}</p>

    <div class="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
      <p class="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">Status</p>
      <p class="mt-2 text-2xl font-black text-slate-800">Coming Soon</p>
      <p class="mt-2 text-sm text-slate-500">Menu untuk role ini akan diaktifkan setelah requirement final siap.</p>
    </div>
  </section>
</template>
