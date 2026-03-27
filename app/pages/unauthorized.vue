<script setup lang="ts">
definePageMeta({
  layout: 'auth'
})
</script>

<template>
  <div class="w-full max-w-xl rounded-[2rem] border border-amber-200 bg-amber-50 p-8 text-center shadow-xl shadow-amber-100">
    <p class="text-xs font-black uppercase tracking-[0.3em] text-amber-700">403</p>
    <h1 class="mt-2 text-3xl font-black text-amber-900">Akses Ditolak</h1>
    <p class="mt-3 text-sm text-amber-800">
      Role akun kamu tidak memiliki izin untuk membuka halaman ini.
    </p>
    <div class="mt-8 flex justify-center gap-3">
      <NuxtLink to="/" class="rounded-xl bg-amber-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-amber-800">
        Kembali ke Dashboard
      </NuxtLink>
      <NuxtLink to="/login" class="rounded-xl border border-amber-300 bg-white px-5 py-2.5 text-sm font-bold text-amber-800 hover:bg-amber-100">
        Login Ulang
      </NuxtLink>
    </div>
  </div>
</template>
