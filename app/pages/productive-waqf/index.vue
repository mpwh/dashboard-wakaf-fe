<script setup lang="ts">
import {
  ArrowUpRight,
  TrendingUp,
  Plus,
  Landmark,
  Briefcase,
  Search,
  LineChart
} from 'lucide-vue-next'
import { ref, computed } from 'vue'
import { Button } from '~/components/ui/button'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Input from '~/components/ui/input/Input.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Table from '~/components/ui/table/Table.vue'
import TableHeader from '~/components/ui/table/TableHeader.vue'
import TableBody from '~/components/ui/table/TableBody.vue'
import TableRow from '~/components/ui/table/TableRow.vue'
import TableHead from '~/components/ui/table/TableHead.vue'
import TableCell from '~/components/ui/table/TableCell.vue'
import { MANAGEMENT_ROLES } from '~/lib/rbac'

const searchQuery = ref('')

const businessStats = {
  totalActive: 14,
  totalCapital: 8500000000,
  totalProfit: 1250000000,
}

const businessRows = [
  {
    id: 'PW-001',
    name: 'Klinik Kesehatan Ummat',
    type: 'Jasa Medis',
    status: 'Active',
    capital: 2500000000,
    assetsLinked: 3,
    startDate: '2023-01-15',
  },
  {
    id: 'PW-002',
    name: 'Minimarket Barokah Margonda',
    type: 'Retail',
    status: 'Active',
    capital: 850000000,
    assetsLinked: 1,
    startDate: '2023-04-10',
  },
  {
    id: 'PW-003',
    name: 'Lahan Pertanian Sayur Organik',
    type: 'Agrikultur',
    status: 'Planned',
    capital: 350000000,
    assetsLinked: 2,
    startDate: null,
  },
  {
    id: 'PW-004',
    name: 'Gedung Serbaguna Al-Ikhlas',
    type: 'Penyewaan Properti',
    status: 'Active',
    capital: 4200000000,
    assetsLinked: 1,
    startDate: '2022-11-05',
  },
]

const filteredBusinesses = computed(() => {
  return businessRows.filter(biz => {
    const keyword = searchQuery.value.toLowerCase()
    return (
      biz.name.toLowerCase().includes(keyword) ||
      biz.type.toLowerCase().includes(keyword) ||
      biz.id.toLowerCase().includes(keyword)
    )
  })
})

const getStatusVariant = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'success'
    case 'planned':
      return 'warning'
    case 'paused':
      return 'secondary'
    case 'closed':
      return 'destructive'
    default:
      return 'outline'
  }
}

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(value)
}

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Manajemen Usaha</p>
          <div class="flex items-center gap-3">
            <div class="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
              <LineChart class="h-6 w-6" />
            </div>
            <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Wakaf Produktif</h1>
          </div>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Kelola dan pantau entitas bisnis hasil kelolaan aset wakaf untuk memastikan pembagian manfaat yang berkelanjutan.
          </p>
          <RoleAccessNote :roles="MANAGEMENT_ROLES" />
        </div>

        <NuxtLink to="/productive-waqf/create" class="inline-flex">
          <Button class="w-fit gap-2 rounded-xl px-5 bg-emerald-600 hover:bg-emerald-700 transition">
            <Plus class="h-4 w-4" />
            Buat Usaha Baru
          </Button>
        </NuxtLink>
      </div>
    </section>

    <!-- KPI Dashboard -->
    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Bisnis Aktif</p>
            <div class="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Briefcase class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ businessStats.totalActive }}</p>
          <p class="text-xs font-medium text-slate-500">Unit usaha yang berjalan</p>
        </CardContent>
      </Card>

      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Nilai Modal</p>
            <div class="rounded-lg bg-sky-50 p-2 text-sky-700"><Landmark class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ formatCurrency(businessStats.totalCapital) }}</p>
          <p class="text-xs font-medium text-slate-500">Akumulasi sumber modal</p>
        </CardContent>
      </Card>

      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Laba Bersih Tersalurkan</p>
            <div class="rounded-lg bg-amber-50 p-2 text-amber-700"><TrendingUp class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ formatCurrency(businessStats.totalProfit) }}</p>
          <p class="text-xs font-medium text-slate-500">Akumulasi distribusi periode ini</p>
        </CardContent>
      </Card>
    </section>

    <!-- Business Table -->
    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
      <CardHeader class="space-y-4 p-6 pb-2">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Daftar Bisnis Produktif</h3>
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Entitas pengelola aset wakaf</p>
          </div>
        </div>

        <div class="relative max-w-md">
          <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            v-model="searchQuery"
            placeholder="Cari berdasarkan nama atau kode bisnis..."
            class="h-10 rounded-xl border-slate-200 pl-10"
          />
        </div>
      </CardHeader>

      <CardContent class="p-6 pt-4">
        <div class="overflow-hidden rounded-2xl border border-slate-200/80">
          <Table>
            <TableHeader>
              <TableRow class="h-12 bg-slate-50 hover:bg-slate-50">
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">ID</TableHead>
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Bisnis</TableHead>
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Tipe</TableHead>
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Aset Linked</TableHead>
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Modal (Capital)</TableHead>
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Status</TableHead>
                <TableHead class="text-right text-xs font-bold uppercase tracking-wider text-slate-500">Aksi</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              <TableRow v-for="biz in filteredBusinesses" :key="biz.id" class="h-16 border-slate-200/70">
                <TableCell class="font-mono text-xs font-bold text-slate-500">{{ biz.id }}</TableCell>
                <TableCell class="font-bold text-slate-900">{{ biz.name }}</TableCell>
                <TableCell class="text-sm font-medium text-slate-600">{{ biz.type }}</TableCell>
                <TableCell class="text-sm font-semibold text-emerald-700">{{ biz.assetsLinked }} Aset</TableCell>
                <TableCell class="text-sm font-medium text-slate-600">{{ formatCurrency(biz.capital) }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusVariant(biz.status)" class="uppercase text-[10px]">{{ biz.status }}</Badge>
                </TableCell>
                <TableCell class="text-right">
                  <NuxtLink :to="`/productive-waqf/${biz.id}`" class="inline-flex">
                    <Button variant="outline" size="sm" class="gap-1.5 h-8">
                      <ArrowUpRight class="h-3.5 w-3.5" />
                      Detail
                    </Button>
                  </NuxtLink>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div v-if="filteredBusinesses.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-10 text-center mt-4">
          <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
            <Search class="h-5 w-5" />
          </div>
          <h4 class="text-base font-bold text-slate-800">Bisnis tidak ditemukan</h4>
          <p class="mt-1 text-sm text-slate-500">Tidak ada entitas bisnis yang sesuai dengan pencarian Anda.</p>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
