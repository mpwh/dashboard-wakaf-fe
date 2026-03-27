<script setup lang="ts">
import type { RoleId } from '~/lib/rbac'
import { ROLE_LABELS } from '~/lib/rbac'

const auth = useAuth()
const route = useRoute()

const username = ref('')
const password = ref('')
const selectedQuickRole = ref<RoleId | 'custom'>('custom')
const formError = ref('')
const isSubmitting = ref(false)

const roleCredentialMap: Record<RoleId, { username: string; password: string }> = {
  super_admin: { username: 'superadmin', password: 'Admin123!' },
  admin: { username: 'admin', password: 'Admin123!' },
  nazhir: { username: 'nazhir', password: 'Admin123!' },
  wakif: { username: 'wakif', password: 'Admin123!' },
  mauquf_alaih: { username: 'mauquf', password: 'Admin123!' },
}

const redirectTo = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') ? target : auth.defaultRoute.value
})

definePageMeta({
  layout: 'auth'
})

const applyQuickRole = (role: RoleId | 'custom') => {
  selectedQuickRole.value = role
  formError.value = ''

  if (role === 'custom') return
  const creds = roleCredentialMap[role]
  username.value = creds.username
  password.value = creds.password
}

const submit = async () => {
  formError.value = ''
  isSubmitting.value = true

  try {
    await auth.login(username.value, password.value)
    await navigateTo(redirectTo.value)
  } catch (error: any) {
    formError.value = error?.data?.detail || 'Login gagal. Periksa username/password.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="grid w-full max-w-4xl gap-10 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-200/70 md:grid-cols-2 md:p-10">
    <section class="space-y-6 rounded-[1.5rem] bg-gradient-to-br from-emerald-700 to-emerald-900 p-8 text-white">
      <p class="text-xs font-black uppercase tracking-[0.25em] text-emerald-100/90">Dashboard Wakaf</p>
      <h1 class="text-3xl font-black leading-tight">Masuk dan kelola organisasi wakaf dengan aman.</h1>
      <p class="text-sm text-emerald-100/90">Role, branch, dan organization context akan dimuat otomatis setelah login.</p>
      <div class="rounded-2xl border border-white/20 bg-white/10 p-4 text-xs">
        Mode demo aktif: login dan data dashboard memakai dummy data lokal (tanpa backend API).
      </div>
      <div class="rounded-2xl border border-white/20 bg-white/10 p-4 text-xs leading-relaxed">
        <p class="font-bold">Demo account:</p>
        <p>superadmin / Admin123!</p>
        <p>admin / Admin123!</p>
        <p>nazhir / Admin123!</p>
        <p>wakif / Admin123!</p>
        <p>mauquf / Admin123!</p>
      </div>
    </section>

    <section class="space-y-6 p-2 md:p-4">
      <div>
        <h2 class="text-2xl font-black tracking-tight text-slate-900">Sign In</h2>
        <p class="mt-1 text-sm text-slate-500">Gunakan akun yang sudah di-assign role oleh admin.</p>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Quick Role Login</label>
          <select
            :value="selectedQuickRole"
            class="h-11 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            @change="applyQuickRole(($event.target as HTMLSelectElement).value as RoleId | 'custom')"
          >
            <option value="custom">Custom (manual input)</option>
            <option v-for="(label, roleId) in ROLE_LABELS" :key="roleId" :value="roleId">{{ label }}</option>
          </select>
          <p class="text-[11px] font-semibold text-slate-500">Pilih role untuk autofill username/password demo.</p>
        </div>

        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Username</label>
          <input
            v-model="username"
            type="text"
            autocomplete="username"
            class="h-11 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="admin_user"
            required
          />
        </div>

        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Password</label>
          <input
            v-model="password"
            type="password"
            autocomplete="current-password"
            class="h-11 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="••••••••"
            required
          />
        </div>

        <p v-if="formError" class="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
          {{ formError }}
        </p>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="h-11 w-full rounded-xl bg-emerald-700 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {{ isSubmitting ? 'Memproses...' : 'Masuk' }}
        </button>
      </form>
    </section>
  </div>
</template>
