<script setup lang="ts">
import {
  Shield,
  Boxes,
  Layers,
  SplitSquareVertical,
  FileBarChart,
  Calculator,
  BookOpen,
  PackageCheck,
  ArrowUpRight,
  Route,
} from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'

definePageMeta({
  allowedRoles: ADMIN_ONLY_ROLES,
})

const masterModules = [
  {
    title: 'Asset Category',
    description: 'Kelola kategori aset sebagai klasifikasi level atas.',
    to: '/master-assets/categories/list',
    icon: Layers,
    accent: 'bg-sky-50 text-sky-700 border-sky-100',
  },
  {
    title: 'Asset Type',
    description: 'Atur jenis aset dan relasinya terhadap kategori.',
    to: '/master-assets/types/list',
    icon: SplitSquareVertical,
    accent: 'bg-emerald-50 text-emerald-700 border-emerald-100',
  },
  {
    title: 'Asset Item',
    description: 'Rawat item aset agar sinkron untuk pemilihan di form aset.',
    to: '/master-assets/items/list',
    icon: Boxes,
    accent: 'bg-amber-50 text-amber-700 border-amber-100',
  },
]

const productiveModules = [
  {
    title: 'Laporan Keuangan',
    description: 'Pantau performa pendapatan, biaya, dan laba usaha produktif.',
    to: '/financial-reports/list',
    icon: FileBarChart,
    accent: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  },
  {
    title: 'Keputusan Alokasi Laba',
    description: 'Tetapkan porsi cadangan dan distribusi dari laba bersih.',
    to: '/profit-allocation-decisions/list',
    icon: Calculator,
    accent: 'bg-cyan-50 text-cyan-700 border-cyan-100',
  },
  {
    title: 'Buku Besar Dana',
    description: 'Lacak arus debit/kredit per jenis dana produktif.',
    to: '/fund-ledgers/list',
    icon: BookOpen,
    accent: 'bg-violet-50 text-violet-700 border-violet-100',
  },
  {
    title: 'Batch Distribusi',
    description: 'Kelola batch penyaluran manfaat berbasis hasil usaha.',
    to: '/distribution-batches/list',
    icon: PackageCheck,
    accent: 'bg-rose-50 text-rose-700 border-rose-100',
  },
]
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-slate-200/70 bg-gradient-to-r from-white via-slate-50 to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-sky-700">
            <Shield class="h-3.5 w-3.5" />
            Portal Admin
          </p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Menu Admin</h1>
          <p class="max-w-3xl text-sm font-medium text-slate-500">
            Pusat navigasi modul administratif untuk master data aset, operasional usage, dan domain wakaf produktif.
          </p>
          <RoleAccessNote :roles="ADMIN_ONLY_ROLES" />
        </div>
        <NuxtLink to="/mauquf/list" class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <Route class="h-4 w-4" />
          Ke Manajemen Aset
        </NuxtLink>
      </div>
    </section>

    <section class="space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-black text-slate-900">Master Data Aset</h2>
        <NuxtLink to="/master-assets/categories/list" class="text-xs font-bold uppercase tracking-wider text-sky-700 hover:underline">
          Buka Modul
        </NuxtLink>
      </div>

      <div class="grid gap-4 md:grid-cols-3">
        <NuxtLink
          v-for="item in masterModules"
          :key="item.to"
          :to="item.to"
          class="group"
        >
          <Card class="h-full rounded-2xl border border-slate-200/70 bg-white shadow-sm transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md">
            <CardHeader class="p-5 pb-2">
              <div :class="['inline-flex h-10 w-10 items-center justify-center rounded-xl border', item.accent]">
                <component :is="item.icon" class="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent class="p-5 pt-2">
              <h3 class="font-bold text-slate-900">{{ item.title }}</h3>
              <p class="mt-1 text-sm text-slate-500">{{ item.description }}</p>
              <p class="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-slate-800">
                Lihat Modul <ArrowUpRight class="h-3.5 w-3.5" />
              </p>
            </CardContent>
          </Card>
        </NuxtLink>
      </div>
    </section>

    <section class="space-y-3">
      <div class="flex items-center justify-between">
        <h2 class="text-lg font-black text-slate-900">Wakaf Produktif</h2>
        <NuxtLink to="/productive-waqf/list" class="text-xs font-bold uppercase tracking-wider text-sky-700 hover:underline">
          Buka Modul
        </NuxtLink>
      </div>

      <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <NuxtLink
          v-for="item in productiveModules"
          :key="item.to"
          :to="item.to"
          class="group"
        >
          <Card class="h-full rounded-2xl border border-slate-200/70 bg-white shadow-sm transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md">
            <CardHeader class="p-5 pb-2">
              <div :class="['inline-flex h-10 w-10 items-center justify-center rounded-xl border', item.accent]">
                <component :is="item.icon" class="h-5 w-5" />
              </div>
            </CardHeader>
            <CardContent class="p-5 pt-2">
              <h3 class="font-bold text-slate-900">{{ item.title }}</h3>
              <p class="mt-1 text-sm text-slate-500">{{ item.description }}</p>
              <p class="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500 group-hover:text-slate-800">
                Lihat Modul <ArrowUpRight class="h-3.5 w-3.5" />
              </p>
            </CardContent>
          </Card>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
