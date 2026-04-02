<script setup lang="ts">
import { FlaskConical, X, Check } from 'lucide-vue-next'
import { MOCK_SCOPE_PRESETS } from '~/composables/useAuth'
import { ROLE_LABELS, SCOPE_LEVEL_COLORS } from '~/lib/rbac'

// Guarded by v-if="isDev" in the parent layout (default.vue)

const auth = useAuth()
const isOpen = ref(false)

// ─── Preset Definitions ───────────────────────────────────────────────────────

interface PresetMeta {
  key: keyof typeof MOCK_SCOPE_PRESETS
  label: string
  sublabel: string
  level: 'system' | 'org' | 'branch'
}

const presets: PresetMeta[] = [
  { key: 'super_admin',      label: 'Super Admin',    sublabel: 'Seluruh Sistem',           level: 'system' },
  { key: 'org_admin',        label: 'Admin',          sublabel: 'Organisasi – LWP',         level: 'org'    },
  { key: 'org_nazhir',       label: 'Nazhir',         sublabel: 'Organisasi – LWP',         level: 'org'    },
  { key: 'org_wakif',        label: 'Wakif',          sublabel: 'Organisasi – LWP',         level: 'org'    },
  { key: 'org_mauquf_alaih', label: "Mauquf 'Alaih",  sublabel: 'Organisasi – LWP',        level: 'org'    },
  { key: 'branch_admin',     label: 'Admin',          sublabel: 'Cabang Jakarta Selatan',   level: 'branch' },
  { key: 'branch_nazhir',    label: 'Nazhir',         sublabel: 'Cabang Surabaya',          level: 'branch' },
  { key: 'wakif',            label: 'Wakif',          sublabel: 'Cabang Jakarta Selatan',   level: 'branch' },
  { key: 'mauquf_alaih',     label: "Mauquf 'Alaih",  sublabel: 'Cabang Jakarta Selatan',  level: 'branch' },
]

const groups = computed(() => [
  { label: '🌐 Sistem',     items: presets.filter(p => p.level === 'system') },
  { label: '🏢 Organisasi', items: presets.filter(p => p.level === 'org')    },
  { label: '🌿 Cabang',     items: presets.filter(p => p.level === 'branch') },
])

// ─── Active Detection ─────────────────────────────────────────────────────────

const activePresetKey = ref<keyof typeof MOCK_SCOPE_PRESETS | null>(null)

const applyPreset = (key: keyof typeof MOCK_SCOPE_PRESETS) => {
  auth.setDevScopes(key)
  activePresetKey.value = key
}

const isActive = (key: keyof typeof MOCK_SCOPE_PRESETS) => activePresetKey.value === key

// ─── Scope display ───────────────────────────────────────────────────────────

const activeScope    = computed(() => auth.activeScope.value)
const scopeColors    = computed(() => SCOPE_LEVEL_COLORS[activeScope.value?.level ?? 'org'])
const scopeContext   = computed(() => {
  const s = activeScope.value
  if (!s) return '–'
  if (s.level === 'system') return 'Seluruh Sistem'
  if (s.level === 'org')    return s.orgName ?? 'Organisasi'
  return s.branchName ?? 'Cabang'
})
</script>

<template>
  <Teleport to="body">
    <div class="fixed bottom-6 right-6 z-[9999] flex flex-col items-end gap-3">

      <!-- ── Minimized state: badge + trigger button ──────────────────── -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 scale-90"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0 scale-90"
      >
        <div v-if="!isOpen" class="flex flex-col items-end gap-2">

          <!-- Mini badge showing active scope -->
          <div
            v-if="activeScope"
            :class="['flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-wider shadow-sm', scopeColors.bg, scopeColors.text, scopeColors.border]"
          >
            <span :class="['h-1.5 w-1.5 rounded-full animate-pulse', scopeColors.dot]" />
            {{ ROLE_LABELS[activeScope.role] }} • {{ activeScope.level === 'system' ? 'Sistem' : activeScope.level === 'org' ? 'Org' : 'Cabang' }}
          </div>

          <!-- Open panel button -->
          <button
            class="flex items-center gap-2 rounded-2xl bg-slate-900 px-4 py-2.5 text-xs font-black text-white shadow-xl shadow-slate-900/30 transition hover:bg-slate-700 active:scale-95"
            @click="isOpen = true"
          >
            <FlaskConical class="h-3.5 w-3.5 text-amber-400" />
            Dev Roles
          </button>
        </div>
      </Transition>

      <!-- ── Expanded Panel ───────────────────────────────────────────── -->
      <Transition
        enter-active-class="transition duration-200 ease-out origin-bottom-right"
        enter-from-class="opacity-0 scale-90 translate-y-2"
        enter-to-class="opacity-100 scale-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in origin-bottom-right"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-90 translate-y-2"
      >
        <div
          v-if="isOpen"
          class="w-72 rounded-3xl border border-slate-200 bg-white shadow-2xl shadow-slate-300/60 overflow-hidden"
        >
          <!-- Dark header -->
          <div class="flex items-center justify-between gap-3 bg-slate-900 px-4 py-3">
            <div class="flex items-center gap-2">
              <FlaskConical class="h-4 w-4 text-amber-400" />
              <span class="text-xs font-black text-white">Dev Role Switcher</span>
              <span class="rounded-full bg-amber-400/20 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-300">
                DEV ONLY
              </span>
            </div>
            <button
              class="rounded-lg p-1 text-slate-400 hover:text-white transition"
              @click="isOpen = false"
            >
              <X class="h-4 w-4" />
            </button>
          </div>

          <!-- Active scope status bar -->
          <div v-if="activeScope" :class="['flex items-center gap-3 px-4 py-3 border-b', scopeColors.bg]">
            <span :class="['h-2 w-2 rounded-full shrink-0 animate-pulse', scopeColors.dot]" />
            <div class="flex flex-col leading-none gap-1 min-w-0">
              <span :class="['text-[10px] font-black uppercase tracking-wider', scopeColors.text]">
                Aktif: {{ ROLE_LABELS[activeScope.role] }}
              </span>
              <span :class="['text-[10px] font-semibold opacity-80 truncate', scopeColors.text]">
                {{ scopeContext }}
              </span>
            </div>
          </div>

          <!-- Role preset list grouped by level -->
          <div class="max-h-96 overflow-y-auto p-3 space-y-4">
            <div v-for="group in groups" :key="group.label" class="space-y-1.5">
              <p class="px-1 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                {{ group.label }}
              </p>

              <button
                v-for="preset in group.items"
                :key="preset.key"
                :class="[
                  'w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-150 border',
                  isActive(preset.key)
                    ? `${SCOPE_LEVEL_COLORS[preset.level].bg} ${SCOPE_LEVEL_COLORS[preset.level].border} ring-1 ring-inset`
                    : 'bg-slate-50 border-slate-100 hover:bg-slate-100 hover:border-slate-200'
                ]"
                @click="applyPreset(preset.key)"
              >
                <span :class="['h-2 w-2 rounded-full shrink-0', SCOPE_LEVEL_COLORS[preset.level].dot]" />

                <span class="flex flex-col leading-none gap-0.5 flex-1 min-w-0">
                  <span
                    :class="[
                      'text-xs font-black',
                      isActive(preset.key) ? SCOPE_LEVEL_COLORS[preset.level].text : 'text-slate-800'
                    ]"
                  >
                    {{ preset.label }}
                  </span>
                  <span class="text-[10px] font-semibold text-slate-400 truncate">
                    {{ preset.sublabel }}
                  </span>
                </span>

                <Check
                  v-if="isActive(preset.key)"
                  :class="['h-3.5 w-3.5 shrink-0', SCOPE_LEVEL_COLORS[preset.level].text]"
                />
              </button>
            </div>
          </div>

          <!-- Footer note -->
          <div class="border-t border-slate-100 bg-slate-50 px-4 py-2.5">
            <p class="text-[10px] font-semibold text-slate-400">
              Hanya tersedia di environment development.
            </p>
          </div>
        </div>
      </Transition>
    </div>
  </Teleport>
</template>
