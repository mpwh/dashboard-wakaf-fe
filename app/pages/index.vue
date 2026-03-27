<script setup lang="ts">
import {
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  MapPin,
  Package,
  TrendingUp,
  Users,
} from 'lucide-vue-next'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import { useAssets } from '~/composables/useAssets'
import { DASHBOARD_ROLES, MANAGEMENT_ROLES } from '~/lib/rbac'

const { stats, formatCurrency } = useAssets()
const auth = useAuth()

const metrics = [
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
]

const recentActivities = [
  { type: 'Update', title: 'Perubahan status Mitsubishi Pajero', time: '2 jam yang lalu', user: 'Admin' },
  { type: 'Entry', title: 'Mauquf baru: Samsung Tablet S6', time: '5 jam yang lalu', user: 'Sistem' },
  { type: 'Maintenance', title: 'Perawatan Kawasaki KLX 150', time: '1 hari yang lalu', user: 'Nazhir' },
]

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

const showManagementActions = computed(() => auth.canAccess(MANAGEMENT_ROLES))

definePageMeta({
  allowedRoles: DASHBOARD_ROLES
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Dashboard Wakaf</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Ringkasan Operasional Hari Ini</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">Pantau aset, kontribusi wakif, dan aktivitas operasional dalam satu tampilan yang fokus.</p>
        </div>
        <div class="text-xs font-semibold text-slate-500">Update terakhir: realtime</div>
      </div>

      <div class="mt-4">
        <RoleAccessNote :roles="DASHBOARD_ROLES" />
      </div>
    </section>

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

    <section class="grid gap-6 xl:grid-cols-3">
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
            <NuxtLink to="/assets" class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-bold text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700">
              Kelola Mauquf
            </NuxtLink>
            <button class="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm font-bold text-slate-700 transition hover:bg-sky-50 hover:text-sky-700">
              Laporan Ringkas
            </button>
          </div>
        </CardContent>
      </Card>

      <Card class="rounded-3xl border border-slate-200/70 bg-white shadow-sm">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <Clock3 class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Aktivitas Terbaru</h3>
          </div>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Jejak operasional</p>
        </CardHeader>

        <CardContent class="p-6 pt-2">
          <div class="space-y-4">
            <div v-for="activity in recentActivities" :key="activity.title" class="rounded-2xl border border-slate-200/70 bg-slate-50 p-4">
              <div class="mb-2 flex items-center justify-between gap-3">
                <span class="inline-flex items-center rounded-lg bg-white px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-500">{{ activity.type }}</span>
                <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">{{ activity.time }}</span>
              </div>
              <p class="text-sm font-bold text-slate-800">{{ activity.title }}</p>
              <p class="mt-1 text-xs font-semibold text-slate-500">oleh {{ activity.user }}</p>
            </div>
          </div>

          <button class="mt-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 hover:text-emerald-800">
            Lihat seluruh log
            <ArrowUpRight class="h-3.5 w-3.5" />
          </button>
        </CardContent>
      </Card>
    </section>

    <section class="rounded-2xl border border-dashed border-slate-300 bg-white/70 p-4">
      <div class="flex items-center gap-3 text-xs font-semibold text-slate-500">
        <MapPin class="h-4 w-4 text-slate-400" />
        Scope data dashboard mengikuti organization dan branch user yang login.
      </div>
    </section>
  </div>
</template>

