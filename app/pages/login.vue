<script setup lang="ts">
const auth = useAuth()
const mockDb = useMockDb()
const route = useRoute()

const username = ref('')
const password = ref('')
const formError = ref('')
const isSubmitting = ref(false)
const selectedQuickRole = ref('manual')

const quickRoles = [
  { value: 'manual', label: 'Manual Input', username: '', password: '' },
  { value: 'super_admin', label: 'Super Admin', username: 'superadmin', password: 'Admin123!' },
  { value: 'admin', label: 'Admin', username: 'admin', password: 'Admin123!' },
  { value: 'nazhir', label: 'Nazhir', username: 'nazhir', password: 'Admin123!' },
  { value: 'wakif', label: 'Wakif', username: 'wakif', password: 'Admin123!' },
  { value: 'mauquf_alaih', label: "Mauquf 'alaih", username: 'mauquf', password: 'Admin123!' },
]

const redirectTo = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && target.startsWith('/') ? target : auth.defaultRoute.value
})

definePageMeta({
  layout: 'auth'
})

const applyQuickRole = () => {
  const selected = quickRoles.find(item => item.value === selectedQuickRole.value)
  if (!selected || selected.value === 'manual') return

  username.value = selected.username
  password.value = selected.password
}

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

const resetDemoAccounts = () => {
  mockDb.resetSeedData()
  selectedQuickRole.value = 'super_admin'
  applyQuickRole()
  formError.value = ''
}
</script>

<template>
  <div class="grid max-w-4xl gap-10 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-200/70 md:grid-cols-2 md:p-10">
    <section class="space-y-6 rounded-[1.5rem] bg-gradient-to-br from-emerald-700 to-emerald-900 p-8 text-white">
      <p class="text-xs font-black uppercase tracking-[0.25em] text-emerald-100/90">Dashboard Wakaf</p>
      <h1 class="text-3xl font-black leading-tight">Masuk dan kelola organisasi wakaf dengan aman.</h1>
      <p class="text-sm text-emerald-100/90">Role, branch, dan organization context akan dimuat otomatis setelah login.</p>
      <div class="rounded-2xl border border-white/20 bg-white/10 p-4 text-xs">
        Mode demo aktif: login dan data dashboard memakai dummy data lokal (tanpa backend API).
      </div>
    </section>

    <section class="space-y-6 p-2 md:p-4">
      <div>
        <h2 class="text-2xl font-black tracking-tight text-slate-900">Sign In</h2>
        <p class="mt-1 text-sm text-slate-500">Gunakan akun yang sudah di-assign role oleh admin.</p>
      </div>

      <form class="space-y-4" @submit.prevent="submit">
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Quick Login Role</label>
          <select
            v-model="selectedQuickRole"
            class="h-11 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            @change="applyQuickRole"
          >
            <option v-for="item in quickRoles" :key="item.value" :value="item.value">
              {{ item.label }}
            </option>
          </select>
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

        <button
          type="button"
          class="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
          @click="resetDemoAccounts"
        >
          Reset Akun Demo (Super Admin)
        </button>
      </form>
    </section>
  </div>
</template>
