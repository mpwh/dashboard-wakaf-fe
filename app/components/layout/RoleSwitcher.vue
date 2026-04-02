<script setup lang="ts">
import { ChevronDown, Building2, GitBranch, Globe, Check, ChevronsUpDown } from 'lucide-vue-next'
import type { ActiveRoleScope } from '~/lib/rbac'
import { ROLE_LABELS, SCOPE_LEVEL_COLORS } from '~/lib/rbac'
import { MOCK_SCOPE_PRESETS } from '~/composables/useAuth'

// ── Props ─────────────────────────────────────────────────────────────────────
const props = withDefaults(defineProps<{
  /** compact = icon-only for collapsed sidebar, dropdown opens to the right */
  compact?: boolean
  /** inline = full-width block for expanded sidebar user card, dropdown opens upward */
  inline?: boolean
}>(), { compact: false, inline: false })

const auth = useAuth()
const isDev = import.meta.dev
const isOpen = ref(false)
const dropdownRef = ref<HTMLElement | null>(null)

// ── Active scope ──────────────────────────────────────────────────────────────
const activeScope  = computed(() => auth.activeScope.value)
const colors       = computed(() => SCOPE_LEVEL_COLORS[activeScope.value?.level ?? 'org'])
const levelIcon    = computed(() => {
  const l = activeScope.value?.level
  if (l === 'system') return Globe
  if (l === 'org')    return Building2
  return GitBranch
})
const roleLabel    = computed(() => ROLE_LABELS[activeScope.value?.role ?? 'admin'])
const contextLine  = computed(() => {
  const s = activeScope.value
  if (!s) return '–'
  if (s.level === 'system') return 'Seluruh Sistem'
  if (s.level === 'org')    return s.orgName ?? 'Organisasi'
  return s.branchName ?? 'Cabang'
})

// ── Dev presets ───────────────────────────────────────────────────────────────
interface DevOption {
  key: keyof typeof MOCK_SCOPE_PRESETS
  scope: ActiveRoleScope
  label: string
  sublabel: string
}

const DEV_META: Array<{ key: keyof typeof MOCK_SCOPE_PRESETS; sublabel: string }> = [
  { key: 'super_admin',      sublabel: 'Seluruh Sistem'        },
  { key: 'org_admin',        sublabel: 'Organisasi – LWP'      },
  { key: 'org_nazhir',       sublabel: 'Organisasi – LWP'      },
  { key: 'org_wakif',        sublabel: 'Organisasi – LWP'      },
  { key: 'org_mauquf_alaih', sublabel: 'Organisasi – LWP'      },
  { key: 'branch_admin',     sublabel: 'Cabang Jakarta Selatan' },
  { key: 'branch_nazhir',    sublabel: 'Cabang Surabaya'        },
  { key: 'wakif',            sublabel: 'Cabang Jakarta Selatan' },
  { key: 'mauquf_alaih',     sublabel: 'Cabang Jakarta Selatan' },
]

const devOptions = computed<DevOption[]>(() =>
  DEV_META.map(m => ({
    key: m.key,
    scope: MOCK_SCOPE_PRESETS[m.key][0],
    label: ROLE_LABELS[MOCK_SCOPE_PRESETS[m.key][0].role],
    sublabel: m.sublabel,
  }))
)

const devGroups = computed(() => [
  { label: '🌐 Sistem',     items: devOptions.value.filter(o => o.scope.level === 'system') },
  { label: '🏢 Organisasi', items: devOptions.value.filter(o => o.scope.level === 'org')    },
  { label: '🌿 Cabang',     items: devOptions.value.filter(o => o.scope.level === 'branch') },
])

// ── Prod scopes ───────────────────────────────────────────────────────────────
const prodScopes = computed(() => auth.assignedScopes.value)
const canSwitch  = computed(() => isDev || prodScopes.value.length > 1)

const activeDevKey = ref<keyof typeof MOCK_SCOPE_PRESETS | null>(null)
const isDevActive  = (key: keyof typeof MOCK_SCOPE_PRESETS) => activeDevKey.value === key
const isSameScope  = (a: ActiveRoleScope, b: ActiveRoleScope | null) =>
  !!b && a.role === b.role && a.level === b.level && (a.branchId ?? null) === (b.branchId ?? null)

// ── Actions ───────────────────────────────────────────────────────────────────
const selectDev = (opt: DevOption) => {
  auth.setDevScopes(opt.key)
  activeDevKey.value = opt.key
  isOpen.value = false
  navigateTo(auth.defaultRoute.value)
}

const selectProd = (scope: ActiveRoleScope) => {
  auth.switchActiveScope(scope)
  isOpen.value = false
  navigateTo(auth.defaultRoute.value)
}

const toggle = () => { if (canSwitch.value) isOpen.value = !isOpen.value }

// ── Outside click ─────────────────────────────────────────────────────────────
onMounted(() => {
  const handler = (e: MouseEvent) => {
    if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node)) isOpen.value = false
  }
  document.addEventListener('mousedown', handler)
  onUnmounted(() => document.removeEventListener('mousedown', handler))
})
</script>

<template>
  <div ref="dropdownRef" class="relative">

    <!-- ══ COMPACT trigger (collapsed sidebar – icon only) ══════════════ -->
    <button
      v-if="compact"
      :class="[
        'relative flex h-9 w-9 items-center justify-center rounded-xl border transition-all duration-200',
        colors.bg, colors.border,
        canSwitch ? 'cursor-pointer hover:brightness-90 active:scale-95' : 'cursor-default'
      ]"
      :title="`${roleLabel} • ${contextLine}`"
      @click="toggle"
    >
      <component :is="levelIcon" :class="['h-4 w-4', colors.text]" />
      <span :class="['absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full border-2 border-white', colors.dot]" />
    </button>

    <!-- ══ INLINE trigger (expanded sidebar – full width block) ═════════ -->
    <button
      v-else-if="inline"
      :disabled="!canSwitch"
      :class="[
        'group flex w-full items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left transition-all duration-200',
        colors.bg, colors.border,
        canSwitch ? 'cursor-pointer hover:brightness-[0.97]' : 'cursor-default'
      ]"
      @click="toggle"
    >
      <!-- icon box -->
      <div :class="['flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/60', colors.text]">
        <component :is="levelIcon" class="h-3.5 w-3.5" />
      </div>
      <!-- text -->
      <div class="flex flex-col leading-none gap-0.5 flex-1 min-w-0">
        <span :class="['text-[10px] font-black uppercase tracking-wider', colors.text]">{{ roleLabel }}</span>
        <span :class="['text-[10px] font-semibold truncate opacity-70', colors.text]">{{ contextLine }}</span>
      </div>
      <!-- caret -->
      <ChevronsUpDown v-if="canSwitch" :class="['h-3.5 w-3.5 shrink-0 opacity-60 transition-transform duration-200', colors.text, isOpen ? 'rotate-180' : '']" />
    </button>

    <!-- ══ PILL trigger (navbar – default) ══════════════════════════════ -->
    <button
      v-else
      :disabled="!canSwitch"
      :class="[
        'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all duration-200',
        colors.bg, colors.text, colors.border,
        canSwitch ? 'cursor-pointer hover:brightness-95' : 'cursor-default opacity-90'
      ]"
      @click="toggle"
    >
      <component :is="levelIcon" class="h-3.5 w-3.5 shrink-0" />
      <span class="flex flex-col items-start leading-none gap-0.5">
        <span class="font-black uppercase tracking-wider" style="font-size:9px;">{{ roleLabel }}</span>
        <span class="font-semibold text-[10px] opacity-70 max-w-[120px] truncate">{{ contextLine }}</span>
      </span>
      <ChevronDown v-if="canSwitch" :class="['h-3 w-3 shrink-0 transition-transform duration-200', isOpen ? 'rotate-180' : '']" />
    </button>

    <!-- ══ DROPDOWN ══════════════════════════════════════════════════════ -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="isOpen"
        :class="[
          'absolute z-50 w-64 rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-200/70 overflow-hidden',
          // compact  → open to the RIGHT
          compact  ? 'left-full top-0 ml-3' :
          // inline   → open UPWARD  
          inline   ? 'bottom-full left-0 right-0 mb-2 w-auto' :
          // pill     → open DOWNWARD to the right
                     'right-0 top-full mt-2'
        ]"
      >
        <!-- header -->
        <div class="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 bg-slate-50">
          <p class="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">Tukar Scope</p>
          <span v-if="isDev" class="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-amber-600">
            dummy
          </span>
        </div>

        <!-- DEV: all preset groups -->
        <template v-if="isDev">
          <div class="p-2 space-y-3 max-h-80 overflow-y-auto">
            <div v-for="group in devGroups" :key="group.label" class="space-y-0.5">
              <p class="px-2 pt-2 pb-1 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                {{ group.label }}
              </p>
              <button
                v-for="opt in group.items"
                :key="opt.key"
                :class="[
                  'w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-left transition-all duration-150',
                  isDevActive(opt.key)
                    ? `${SCOPE_LEVEL_COLORS[opt.scope.level].bg} ${SCOPE_LEVEL_COLORS[opt.scope.level].text} font-bold`
                    : 'text-slate-700 hover:bg-slate-50'
                ]"
                @click="selectDev(opt)"
              >
                <span :class="['h-2 w-2 rounded-full shrink-0', SCOPE_LEVEL_COLORS[opt.scope.level].dot]" />
                <span class="flex flex-col leading-none gap-0.5 flex-1 min-w-0">
                  <span class="text-[11px] font-bold">{{ opt.label }}</span>
                  <span class="text-[10px] opacity-55 truncate">{{ opt.sublabel }}</span>
                </span>
                <Check v-if="isDevActive(opt.key)" class="h-3.5 w-3.5 shrink-0 opacity-80" />
              </button>
            </div>
          </div>
        </template>

        <!-- PROD: user's real scopes -->
        <template v-else>
          <div class="p-2 space-y-1 max-h-72 overflow-y-auto">
            <button
              v-for="(scope, idx) in prodScopes"
              :key="idx"
              :class="[
                'w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all duration-150',
                isSameScope(scope, activeScope)
                  ? `${SCOPE_LEVEL_COLORS[scope.level].bg} ${SCOPE_LEVEL_COLORS[scope.level].text} font-bold`
                  : 'text-slate-700 hover:bg-slate-50'
              ]"
              @click="selectProd(scope)"
            >
              <span :class="['h-2 w-2 rounded-full shrink-0', SCOPE_LEVEL_COLORS[scope.level].dot]" />
              <span class="flex flex-col leading-none gap-1 flex-1 min-w-0">
                <span class="text-[11px] font-bold uppercase tracking-wider">{{ ROLE_LABELS[scope.role] }}</span>
                <span class="text-[10px] opacity-60 truncate">
                  {{ scope.level === 'system' ? 'Seluruh Sistem' : scope.level === 'org' ? scope.orgName : scope.branchName }}
                </span>
              </span>
              <Check v-if="isSameScope(scope, activeScope)" class="h-3.5 w-3.5 shrink-0 opacity-80" />
            </button>
          </div>
        </template>

        <!-- footer -->
        <div class="px-4 py-2 border-t border-slate-100 bg-slate-50">
          <p class="text-[10px] font-semibold text-slate-400">
            {{ isDev ? 'Mode dummy – tidak mempengaruhi backend.' : `${prodScopes.length} scope aktif.` }}
          </p>
        </div>
      </div>
    </Transition>

  </div>
</template>
