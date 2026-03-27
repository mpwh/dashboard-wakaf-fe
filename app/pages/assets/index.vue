<script setup lang="ts">
import {
  Eye,
  MapPin,
  Package,
  Plus,
  Search,
  TrendingUp,
} from 'lucide-vue-next'
import { useAssets } from '~/composables/useAssets'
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

const { assets, stats, formatCurrency } = useAssets()
const searchQuery = ref('')
const selectedLocation = ref('Semua Lokasi')

const locationOptions = computed(() => [
  'Semua Lokasi',
  ...new Set(assets.value.map(asset => asset.location)),
])

const filteredAssets = computed(() => {
  return assets.value.filter(asset => {
    const keyword = searchQuery.value.toLowerCase()
    const matchesSearch =
      asset.name.toLowerCase().includes(keyword) ||
      asset.id.toLowerCase().includes(keyword) ||
      asset.wakif.toLowerCase().includes(keyword)

    const matchesLocation = selectedLocation.value === 'Semua Lokasi' || asset.location === selectedLocation.value

    return matchesSearch && matchesLocation
  })
})

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'Berfungsi':
      return 'success'
    case 'Dirawat':
      return 'warning'
    case 'Rusak':
      return 'destructive'
    default:
      return 'secondary'
  }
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
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Asset Management</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Daftar Mauquf</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Kelola data aset wakaf dengan struktur table yang konsisten, mudah dipindai, dan cepat ditindaklanjuti.
          </p>
          <RoleAccessNote :roles="MANAGEMENT_ROLES" />
        </div>

        <NuxtLink to="/assets/create" class="inline-flex">
          <Button class="w-fit gap-2 rounded-xl px-5">
            <Plus class="h-4 w-4" />
            Tambah Mauquf
          </Button>
        </NuxtLink>
      </div>
    </section>

    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Mauquf</p>
            <div class="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Package class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ stats.totalAssets }}</p>
          <p class="text-xs font-medium text-slate-500">Unit aktif terdata</p>
        </CardContent>
      </Card>

      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Nilai Portofolio</p>
            <div class="rounded-lg bg-sky-50 p-2 text-sky-700"><TrendingUp class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ formatCurrency(stats.totalValue) }}</p>
          <p class="text-xs font-medium text-slate-500">Total estimasi nilai</p>
        </CardContent>
      </Card>

      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Lokasi Aktif</p>
            <div class="rounded-lg bg-amber-50 p-2 text-amber-700"><MapPin class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ locationOptions.length - 1 }}</p>
          <p class="text-xs font-medium text-slate-500">Sebaran area operasional</p>
        </CardContent>
      </Card>
    </section>

    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
      <CardHeader class="space-y-4 p-6 pb-2">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Data Mauquf</h3>
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Filter by keyword dan lokasi</p>
          </div>
        </div>

        <div class="grid gap-3 md:grid-cols-[1fr,220px]">
          <div class="relative">
            <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              v-model="searchQuery"
              placeholder="Cari kode, nama mauquf, atau wakif"
              class="h-10 rounded-xl border-slate-200 pl-10"
            />
          </div>

          <select
            v-model="selectedLocation"
            class="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-400"
          >
            <option v-for="location in locationOptions" :key="location" :value="location">
              {{ location }}
            </option>
          </select>
        </div>
      </CardHeader>

      <CardContent class="p-6 pt-4">
        <div class="overflow-hidden rounded-2xl border border-slate-200/80">
          <Table>
            <TableHeader>
              <TableRow class="h-12 bg-slate-50 hover:bg-slate-50">
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Kode Inventaris</TableHead>
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Mauquf</TableHead>
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Wakif</TableHead>
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Lokasi</TableHead>
                <TableHead class="text-xs font-bold uppercase tracking-wider text-slate-500">Status</TableHead>
                <TableHead class="text-right text-xs font-bold uppercase tracking-wider text-slate-500">Aksi</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              <TableRow v-for="asset in filteredAssets" :key="asset.id" class="h-16 border-slate-200/70">
                <TableCell class="font-mono text-xs font-bold text-slate-500">{{ asset.id }}</TableCell>
                <TableCell class="font-bold text-slate-900">{{ asset.name }}</TableCell>
                <TableCell class="text-sm font-medium text-slate-600">{{ asset.wakif }}</TableCell>
                <TableCell class="text-sm font-medium text-slate-600">{{ asset.location }}</TableCell>
                <TableCell>
                  <Badge :variant="getStatusVariant(asset.status)">{{ asset.status }}</Badge>
                </TableCell>
                <TableCell class="text-right">
                  <NuxtLink :to="`/assets/${asset.id}`" class="inline-flex">
                    <Button variant="outline" size="sm" class="gap-1.5">
                      <Eye class="h-3.5 w-3.5" />
                      Detail
                    </Button>
                  </NuxtLink>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div v-if="filteredAssets.length === 0" class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 px-4 py-10 text-center">
          <div class="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-white text-slate-400 shadow-sm">
            <Search class="h-5 w-5" />
          </div>
          <h4 class="text-base font-bold text-slate-800">Data tidak ditemukan</h4>
          <p class="mt-1 text-sm text-slate-500">Ubah kata kunci atau filter lokasi untuk melihat data yang sesuai.</p>
        </div>
      </CardContent>
    </Card>
  </div>
</template>


