<script setup lang="ts">
const auth = useAuth()
const route = useRoute()

const username = ref('')
const password = ref('')
const formError = ref('')
const isSubmitting = ref(false)

const redirectTo = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') ? target : auth.defaultRoute.value
})

definePageMeta({
  layout: 'auth'
})

const submit = async () => {
  formError.value = ''
  isSubmitting.value = true

  try {
    await auth.login(username.value, password.value)
    await navigateTo(redirectTo.value)
  } catch (error: any) {
    formError.value = error?.data?.detail || error?.message || 'Login gagal. Periksa username/password.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-2xl shadow-slate-200/70">
    <div class="grid md:grid-cols-[1.15fr_0.85fr]">
      <section class="relative overflow-hidden bg-gradient-to-br from-emerald-800 via-emerald-700 to-slate-900 p-8 text-white md:p-12">
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_32%),radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.18),transparent_38%)]" />
        <div class="relative space-y-6">
          <p class="text-xs font-black uppercase tracking-[0.3em] text-emerald-100/90">Dashboard Wakaf</p>
          <div class="space-y-3">
            <h1 class="max-w-md text-4xl font-black leading-tight tracking-tight md:text-5xl">
              Masuk ke sistem wakaf dengan alur yang lebih rapi.
            </h1>
            <p class="max-w-lg text-sm leading-6 text-emerald-100/85 md:text-base">
              Gunakan akun resmi yang sudah di-assign role oleh admin. Semua akses, scope, dan data organisasi akan dimuat setelah login berhasil.
            </p>
          </div>

          <div class="grid gap-3 sm:grid-cols-3">
            <div class="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p class="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-100/80">Aman</p>
              <p class="mt-1 text-sm font-semibold text-white">Login langsung ke API</p>
            </div>
            <div class="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p class="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-100/80">Role Based</p>
              <p class="mt-1 text-sm font-semibold text-white">Hak akses otomatis</p>
            </div>
            <div class="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur">
              <p class="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-100/80">Ringkas</p>
              <p class="mt-1 text-sm font-semibold text-white">Tanpa menu demo</p>
            </div>
          </div>
        </div>
      </section>

      <section class="flex flex-col justify-center p-8 md:p-12">
        <div class="mb-8 space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.22em] text-emerald-700">Sign In</p>
          <h2 class="text-3xl font-black tracking-tight text-slate-900">Masuk ke dashboard</h2>
          <p class="text-sm text-slate-500">Gunakan username dan password dari admin sistem.</p>
        </div>

        <form class="space-y-4" @submit.prevent="submit">
          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Username</label>
            <input
              v-model.trim="username"
              type="text"
              autocomplete="username"
              autofocus
              class="h-12 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
              placeholder="Masukkan username"
              required
            />
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Password</label>
            <input
              v-model="password"
              type="password"
              autocomplete="current-password"
              class="h-12 w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
              placeholder="Masukkan password"
              required
            />
          </div>

          <p v-if="formError" class="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {{ formError }}
          </p>

          <button
            type="submit"
            :disabled="isSubmitting"
            class="flex h-12 w-full items-center justify-center rounded-2xl bg-emerald-700 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {{ isSubmitting ? 'Memproses...' : 'Masuk' }}
          </button>
        </form>
      </section>
    </div>
  </div>
</template>
