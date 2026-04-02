<script setup lang="ts">
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  TrendingUp,
  Users,
  Building2,
  GitBranch,
  Globe,
  LineChart,
  ClipboardList,
} from 'lucide-vue-next'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import { useAssets } from '~/composables/useAssets'
import { useProductiveWaqfDashboard, useAuditLogs } from '~/composables/useProductiveWaqfModules'
import { DASHBOARD_ROLES, MANAGEMENT_ROLES, SCOPE_LEVEL_COLORS, ROLE_LABELS } from '~/lib/rbac'

const auth = useAuth()
const scope = useScope()
const { stats, formatCurrency } = useAssets()
const { productiveSummary, fetchProductiveSummary, isLoading: isSummaryLoading } = useProductiveWaqfDashboard()
const { items: auditLogs, fetch: fetchAuditLogs, isLoading: isAuditLoading } = useAuditLogs()

// Basic metrics from Asset module
const metrics = computed(() => [
  {
    label: 'Total Aset',
    value: stats.value.totalAssets.toString(),
    icon: Package,
    color: 'text-sky-700',
    bg: 'bg-sky-50',
    desc: 'Unit terdata aktif'
  },
  {
    label: 'Nilai Estimasi',
    value: formatCurrency(stats.value.totalValue),
    icon: TrendingUp,
    color: 'text-emerald-700',
    bg: 'bg-emerald-50',
    desc: 'Valuasi portofolio'
  },
  {
    label: 'Kondisi Baik',
    value: `${stats.value.goodConditionPercent}%`,
    icon: CheckCircle2,
    color: 'text-amber-700',
    bg: 'bg-amber-50',
    desc: 'Status operasional'
  },
  {
    label: 'Wakif Aktif',
    value: stats.value.activeWakifCount.toString(),
    icon: Users,
    color: 'text-indigo-700',
    bg: 'bg-indigo-50',
    desc: 'Kontributor aktif'
  },
])

// Productive Waqf highlight metrics
const productiveMetrics = computed(() => [
  { label: 'Usaha Aktif', value: productiveSummary.value?.active_businesses ?? 0, icon: LineChart, color: 'text-blue-700' },
  { label: 'Total Modal', value: formatCurrency(Number(productiveSummary.value?.total_capital ?? 0)), icon: TrendingUp, color: 'text-emerald-700' },
  { label: 'Manfaat YTD', value: formatCurrency(Number(productiveSummary.value?.total_distributed_ytd ?? 0)), icon: Users, color: 'text-purple-700' },
])

const distribution = [
  { name: 'Kendaraan', value: 40, color: 'bg-emerald-600', hex: '#059669' },
  { name: 'Elektronik', value: 30, color: 'bg-sky-600', hex: '#0284c7' },
  { name: 'Properti', value: 30, color: 'bg-amber-600', hex: '#d97706' },
]

const distributionChartStyle = computed(() => {
  let progress = 0
  const segments = distribution.map((item) => {
    const start = progress
    progress += item.value
    return `${item.hex} ${start}% ${progress}%`
  })

  return {
    background: `conic-gradient(${segments.join(', ')})`
  }
})

const showManagementActions = computed(() => scope.canEdit.value)

// Scope-aware header
const scopeColors = computed(() => SCOPE_LEVEL_COLORS[auth.activeScope.value?.level ?? 'org'])
const scopeLevelIcon = computed(() => {
  const level = auth.activeScope.value?.level
  if (level === 'system') return Globe
  if (level === 'org') return Building2
  return GitBranch
})
const dashboardTitle = computed(() => {
  if (!auth.activeScope.value) return 'Ringkasan Operasional'
  const s = auth.activeScope.value
  if (s.level === 'system') return 'Ringkasan Sistem'
  if (s.level === 'org') return `Ringkasan Organisasi – ${s.orgName ?? ''}`
  return `Ringkasan Cabang – ${s.branchName ?? ''}`
})
const dashboardSubTitle = computed(() => {
  if (scope.isOrgLevel.value) return 'Menampilkan data agregat dari semua cabang.'
  if (scope.isBranchLevel.value) return `Menampilkan data untuk ${auth.activeScope.value?.branchName ?? 'cabang Anda'} saja.`
  return 'Menampilkan data seluruh sistem.'
})

const fetchDashboardData = async () => {
  await Promise.all([
    fetchProductiveSummary(),
    fetchAuditLogs({ limit: 5 })
  ])
}

// Re-fetch when scope changes
watch(() => auth.activeScope.value, fetchDashboardData)

onMounted(fetchDashboardData)

definePageMeta({
  allowedRoles: DASHBOARD_ROLES
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
    <!-- Scope-aware header -->
    <section :class="['rounded-3xl border p-6 shadow-sm bg-gradient-to-r from-white to-slate-50', scopeColors.border]">
      <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <!-- Scope badge -->
          <div :class="['inline-flex items-center gap-2 rounded-xl border px-3 py-1.5', scopeColors.bg, scopeColors.border]">
            <component :is="scopeLevelIcon" :class="['h-3.5 w-3.5', scopeColors.text]" />
            <span :class="['text-[10px] font-black uppercase tracking-[0.2em]', scopeColors.text]">
              {{ auth.activeScope.value ? ROLE_LABELS[auth.activeScope.value.role] : 'Dashboard' }}
            </span>
          </div>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">{{ dashboardTitle }}</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-500">{{ dashboardSubTitle }}</p>
        </div>
        <div class="text-xs font-semibold text-slate-400">Update terakhir: realtime</div>
      </div>
    </section>

    <!-- Essential Metrics -->
    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Card v-for="item in metrics" :key="item.label" class="rounded-2xl border border-slate-200/70 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
        <CardContent class="p-5">
          <div class="mb-4 flex items-center justify-between">
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">{{ item.label }}</p>
            <div :class="['rounded-xl p-2.5', item.bg]">
              <component :is="item.icon" :class="['h-4 w-4', item.color]" />
            </div>
          </div>

          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ item.value }}</p>
          <p class="mt-1 text-xs font-medium text-slate-500">{{ item.desc }}</p>
        </CardContent>
      </Card>
    </section>

    <!-- Productive Waqf Overview (New Section) -->
    <section v-if="scope.canEdit.value || scope.isOrgLevel.value" class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-black text-slate-900 flex items-center gap-2">
          <LineChart class="h-5 w-5 text-primary" />
          Ringkasan Wakaf Produktif
        </h3>
        <NuxtLink to="/productive-waqf/list" class="text-xs font-bold text-primary hover:underline">Lihat Semua</NuxtLink>
      </div>
      <div class="grid gap-4 sm:grid-cols-3">
        <div v-for="p in productiveMetrics" :key="p.label" class="flex items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm">
          <div :class="['flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50', p.color]">
            <component :is="p.icon" class="h-5 w-5" />
          </div>
          <div>
            <p class="text-[10px] font-bold uppercase tracking-wider text-slate-400">{{ p.label }}</p>
            <p class="text-lg font-black text-slate-800">{{ p.value }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="grid gap-6 xl:grid-cols-3">
      <!-- Distribution Chart -->
      <Card class="xl:col-span-2 rounded-3xl border border-slate-200/70 bg-white shadow-sm">
        <CardHeader class="p-6 pb-2">
          <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Distribusi Mauquf</h3>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Kategori aset aktif</p>
        </CardHeader>

        <CardContent class="p-6 pt-4">
          <div class="grid gap-6 lg:grid-cols-[auto,1fr] lg:items-center">
            <div class="mx-auto flex h-44 w-44 items-center justify-center rounded-full border-[14px] border-slate-100 bg-white shadow-inner">
              <div class="flex h-36 w-36 items-center justify-center rounded-full" :style="distributionChartStyle">
                <div class="flex h-24 w-24 flex-col items-center justify-center rounded-full bg-white shadow-sm">
                  <span class="text-2xl font-black tracking-tight text-slate-900">{{ stats.totalAssets }}</span>
                  <span class="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">Unit</span>
                </div>
              </div>
            </div>

            <div class="space-y-4">
              <div v-for="item in distribution" :key="item.name" class="space-y-2">
                <div class="flex items-center justify-between text-sm">
                  <div class="flex items-center gap-2">
                    <span :class="['h-2.5 w-2.5 rounded-full', item.color]" />
                    <span class="font-semibold text-slate-700">{{ item.name }}</span>
                  </div>
                  <span class="text-xs font-bold text-slate-500">{{ item.value }}%</span>
                </div>
                <div class="h-2.5 rounded-full bg-slate-100">
                  <div :class="['h-full rounded-full transition-all duration-700', item.color]" :style="{ width: `${item.value}%` }" />
                </div>
              </div>
            </div>
          </div>

          <div v-if="showManagementActions" class="mt-8 grid gap-3 sm:grid-cols-2">
            <NuxtLink to="/mauquf/list" class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-sm font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700">
              Kelola Mauquf
            </NuxtLink>
            <NuxtLink to="/financial-reports/list" class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-center text-sm font-bold text-slate-700 transition hover:bg-sky-50 hover:text-sky-700">
              Laporan Ringkas
            </NuxtLink>
          </div>
        </CardContent>
      </Card>

      <!-- Recent Audit Logs -->
      <Card class="rounded-3xl border border-slate-200/70 bg-white shadow-sm">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <Clock3 class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Aktivitas Terbaru</h3>
          </div>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Jejak operasional</p>
        </CardHeader>

        <CardContent class="p-6 pt-2">
          <div v-if="isAuditLoading" class="flex justify-center py-10">
            <div class="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          </div>
          <div v-else-if="auditLogs.length > 0" class="space-y-4">
            <div v-for="activity in auditLogs.slice(0, 4)" :key="activity.id" class="rounded-2xl border border-slate-200/70 bg-slate-50 p-4">
              <div class="mb-2 flex items-center justify-between gap-3">
                <span class="inline-flex items-center rounded-lg bg-white px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {{ activity.object_type || 'System' }}
                </span>
                <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  {{ new Date(activity.logged_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) }}
                </span>
              </div>
              <p class="text-sm font-bold text-slate-800 leading-tight">{{ activity.action }}</p>
              <p class="mt-1 text-[10px] font-semibold text-slate-500">oleh {{ activity.actor_name || 'System' }}</p>
            </div>
          </div>
          <div v-else class="py-10 text-center text-xs text-muted-foreground font-medium">
            Tidak ada aktivitas terbaru.
          </div>

          <NuxtLink to="/audit-logs/list" class="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 hover:text-emerald-800">
            Lihat seluruh log
            <ArrowUpRight class="h-3.5 w-3.5" />
          </NuxtLink>
        </CardContent>
      </Card>
    </section>

    <section class="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-4">
      <div class="flex items-center gap-3 text-xs font-semibold text-slate-500">
        <MapPin class="h-4 w-4 text-slate-400" />
        {{ scope.scopeContextLabel.value }}
      </div>
    </section>
  </div>
</template>


