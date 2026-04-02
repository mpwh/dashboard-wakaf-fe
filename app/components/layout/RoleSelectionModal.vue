<script setup lang="ts">
import { computed } from 'vue'
import { GitBranch, ChevronRight, Shield, X } from 'lucide-vue-next'
import { ROLE_LABELS, SCOPE_LEVEL_COLORS, SCOPE_LEVEL_LABELS, resolveScopeBadge, type ActiveRoleScope } from '~/lib/rbac'

const auth = useAuth()
const isDev = import.meta.dev
const safeAssignedScopes = computed<ActiveRoleScope[]>(() => auth?.assignedScopes?.value ?? [])

const emit = defineEmits<{
  close: []
}>()

const mafScope = computed<ActiveRoleScope | null>(() => {
  const scope = safeAssignedScopes.value.find(s => s.branchId === 'BRC-MAF' && s.role === 'nazhir')
  if (!scope) return null
  return {
    ...scope,
    branchName: 'MAF Situdaun',
    badge: resolveScopeBadge(scope) ?? 'Wakaf Pengguanaan'
  }
})

const branchScope = computed<ActiveRoleScope | null>(() => {
  // Burdah Laundry Situdaun branch-level scope (branch_nazhir)
  const scope = safeAssignedScopes.value.find(s => s.branchId === 'BRC-SUB' && s.role === 'nazhir')
  if (!scope) return null
  return {
    ...scope,
    branchName: 'Burdah Laundry Situdaun',
    badge: resolveScopeBadge(scope) ?? 'Wakaf Produktif'
  }
})

const close = () => emit('close')

const selectScope = (scope: ActiveRoleScope) => {
  if (auth?.switchActiveScope) {
    auth.switchActiveScope(scope)
  }
  close()
}

const selectMafScope = () => {
  if (mafScope.value) {
    selectScope(mafScope.value)
    return
  }
  if (isDev) {
    auth?.setDevScopes?.('org_nazhir')
    close()
  }
}

const selectBranchScope = () => {
  if (branchScope.value) {
    selectScope(branchScope.value)
    return
  }
  if (isDev) {
    auth?.setDevScopes?.('branch_nazhir')
    close()
  }
}
</script>

<template>
  <div class="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-md">
    <div class="w-full max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_30px_80px_rgba(2,6,23,0.35)]">
      <div class="flex items-center justify-between border-b border-slate-200 bg-slate-50/80 px-6 py-4">
        <div>
          <p class="text-[10px] font-black uppercase tracking-[0.24em] text-emerald-700">Role Selector</p>
          <h2 class="text-xl font-black tracking-tight text-slate-900">Pilih Role Aktif</h2>
        </div>
        <button class="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-800" @click="close">
          <X class="h-4 w-4" />
        </button>
      </div>

      <div class="grid gap-0 lg:grid-cols-[1.12fr_0.88fr]">
        <section class="relative overflow-hidden bg-gradient-to-br from-emerald-900 via-emerald-800 to-slate-900 p-8 text-white">
          <div class="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.16),transparent_33%),radial-gradient(circle_at_bottom_left,rgba(6,182,212,0.22),transparent_42%)]" />
          <div class="relative space-y-5">
            <h1 class="max-w-xl text-4xl font-black leading-tight tracking-tight">
              Pilih level dan role sebelum lanjut kerja.
            </h1>
            <p class="max-w-xl text-sm leading-6 text-emerald-100/90">
              Ini versi prototype, jadi semua role ditampilkan. Pilih salah satu scope yang tersedia untuk masuk ke konteks kerja yang tepat.
            </p>

            <div class="grid gap-3 sm:grid-cols-1">
              <div class="rounded-2xl border border-white/20 bg-white/10 px-4 py-3 backdrop-blur">
                <p class="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-100/80">Branch</p>
                <p class="mt-1 text-sm font-semibold">Hak akses per cabang</p>
              </div>
            </div>
          </div>
        </section>

        <section class="space-y-5 p-6 lg:p-8">
          <p class="text-sm text-slate-500">Klik kartu role untuk mengaktifkan scope nadzir.</p>

          <div class="space-y-5 max-h-[64vh] overflow-y-auto pr-1">
            <div class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              <div class="mb-3 flex items-center gap-2">
                <GitBranch class="h-4 w-4 text-emerald-700" />
                <div>
                  <h3 class="text-sm font-black uppercase tracking-[0.18em] text-slate-800">Tingkat Branch</h3>
                  <p class="text-xs text-slate-500">Role yang dibatasi pada cabang tertentu.</p>
                </div>
              </div>

              <button
                class="group flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                :class="[
                  SCOPE_LEVEL_COLORS.branch.bg,
                  SCOPE_LEVEL_COLORS.branch.border,
                  SCOPE_LEVEL_COLORS.branch.text
                ]"
                @click="selectMafScope"
              >
                <div class="min-w-0 space-y-1">
                  <div class="flex items-center gap-2">
                    <Shield class="h-4 w-4 shrink-0" />
                    <p class="text-base font-black">{{ ROLE_LABELS.nazhir }}</p>
                  </div>
                  <p class="truncate text-xs font-semibold opacity-80">MAF Situdaun</p>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="inline-block px-2 py-1 rounded-full bg-white/30 text-[10px] font-bold uppercase tracking-wider">{{ SCOPE_LEVEL_LABELS.branch }}</span>
                    <span v-if="mafScope?.badge" class="inline-block px-2 py-1 rounded-full bg-white/40 text-[10px] font-bold uppercase tracking-wider">{{ mafScope.badge }}</span>
                  </div>
                </div>
                <ChevronRight class="h-5 w-5 shrink-0 opacity-70 transition-transform group-hover:translate-x-1" />
              </button>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
              <div class="mb-3 flex items-center gap-2">
                <GitBranch class="h-4 w-4 text-emerald-700" />
                <div>
                  <h3 class="text-sm font-black uppercase tracking-[0.18em] text-slate-800">Tingkat Branch</h3>
                  <p class="text-xs text-slate-500">Role yang dibatasi pada cabang tertentu.</p>
                </div>
              </div>

              <button
                class="group flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
                :class="[
                  SCOPE_LEVEL_COLORS.branch.bg,
                  SCOPE_LEVEL_COLORS.branch.border,
                  SCOPE_LEVEL_COLORS.branch.text
                ]"
                @click="selectBranchScope"
              >
                <div class="min-w-0 space-y-1">
                  <div class="flex items-center gap-2">
                    <Shield class="h-4 w-4 shrink-0" />
                    <p class="text-base font-black">{{ ROLE_LABELS.nazhir }}</p>
                  </div>
                  <p class="truncate text-xs font-semibold opacity-80">Burdah Laundry Situdaun</p>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="inline-block px-2 py-1 rounded-full bg-white/30 text-[10px] font-bold uppercase tracking-wider">{{ SCOPE_LEVEL_LABELS.branch }}</span>
                    <span v-if="branchScope?.badge" class="inline-block px-2 py-1 rounded-full bg-white/40 text-[10px] font-bold uppercase tracking-wider">{{ branchScope.badge }}</span>
                  </div>
                </div>
                <ChevronRight class="h-5 w-5 shrink-0 opacity-70 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  </div>
</template>