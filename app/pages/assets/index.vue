<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Eye, MapPin, Package, Plus, Search, TrendingUp, RefreshCw } from 'lucide-vue-next'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
import { useAssets } from '~/composables/useAssets'
import Button from '~/components/ui/button/Button.vue'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Input from '~/components/ui/input/Input.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import Card from '~/components/ui/card/Card.vue'
import CardContent from '~/components/ui/card/CardContent.vue'

definePageMeta({ allowedRoles: MANAGEMENT_ROLES })
useHead({ title: 'Daftar Mauquf' })

const { assets, stats, isLoading, error, fetchAssets, formatCurrency } = useAssets()
const searchQuery = ref('')
const selectedLocation = ref('Semua Lokasi')

const locations = computed(() => ['Semua Lokasi', ...new Set(assets.value.map(asset => asset.location).filter(Boolean) as string[])])

const filteredAssets = computed(() => {
  const keyword = searchQuery.value.toLowerCase()
  return assets.value.filter((asset) => {
    const matchesSearch =
      asset.code.toLowerCase().includes(keyword) ||
      asset.name.toLowerCase().includes(keyword) ||
      (asset.asset_item?.name ?? '').toLowerCase().includes(keyword)

    const matchesLocation = selectedLocation.value === 'Semua Lokasi' || asset.location === selectedLocation.value
    return matchesSearch && matchesLocation
  })
})

const getStatusVariant = (status: string) => {
  switch (status) {
    case 'active': return 'success'
    case 'managed': return 'default'
    case 'draft': return 'secondary'
    case 'inactive': return 'warning'
    case 'archived': return 'outline'
    default: return 'outline'
  }
}

onMounted(() => {
  fetchAssets()
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Asset Management</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Daftar Mauquf</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">Kelola aset wakaf yang sudah terdaftar ke backend.</p>
          <RoleAccessNote :roles="MANAGEMENT_ROLES" />
        </div>

        <div class="flex gap-2">
          <Button variant="outline" class="gap-2 rounded-xl" @click="fetchAssets()">
            <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': isLoading }" />
            Refresh
          </Button>
          <NuxtLink to="/assets/create" class="inline-flex">
            <Button class="w-fit gap-2 rounded-xl px-5">
              <Plus class="h-4 w-4" />
              Tambah Mauquf
            </Button>
          </NuxtLink>
        </div>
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
          <p class="text-xs font-medium text-slate-500">Aset dari backend</p>
        </CardContent>
      </Card>

      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Nilai Portofolio</p>
            <div class="rounded-lg bg-sky-50 p-2 text-sky-700"><TrendingUp class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ formatCurrency(stats.totalValue) }}</p>
          <p class="text-xs font-medium text-slate-500">Estimasi nilai aset</p>
        </CardContent>
      </Card>

      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Lokasi Aktif</p>
            <div class="rounded-lg bg-amber-50 p-2 text-amber-700"><MapPin class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ Math.max(locations.length - 1, 0) }}</p>
          <p class="text-xs font-medium text-slate-500">Sebaran lokasi terdata</p>
        </CardContent>
      </Card>
    </section>

    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
      <CardContent class="p-6 space-y-4">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Data Mauquf</h3>
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Filter by keyword dan lokasi</p>
          </div>

          <div class="grid gap-3 md:grid-cols-[1fr,220px] w-full md:w-auto md:min-w-[520px]">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input v-model="searchQuery" placeholder="Cari kode, nama, atau asset item" class="h-10 rounded-xl border-slate-200 pl-10" />
            </div>

            <select v-model="selectedLocation" class="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-400">
              <option v-for="location in locations" :key="location" :value="location">{{ location }}</option>
            </select>
          </div>
        </div>

        <div v-if="error" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{{ error }}</div>

        <div v-if="isLoading" class="flex justify-center py-16">
          <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>

        <div v-else class="overflow-hidden rounded-2xl border border-slate-200/80">
          <table class="w-full text-sm">
            <thead class="bg-slate-50/80">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Kode</th>
                <th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Nama</th>
                <th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Asset Item</th>
                <th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Status</th>
                <th class="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-500">Lokasi</th>
                <th class="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-500">Aksi</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr v-for="asset in filteredAssets" :key="asset.id" class="hover:bg-slate-50/60 transition-colors">
                <td class="px-4 py-4 font-mono text-xs font-bold text-slate-500">{{ asset.code }}</td>
                <td class="px-4 py-4 font-bold text-slate-900">{{ asset.name }}</td>
                <td class="px-4 py-4 text-slate-600">{{ asset.asset_item?.asset_type?.category?.name }} / {{ asset.asset_item?.asset_type?.name }} / {{ asset.asset_item?.name }}</td>
                <td class="px-4 py-4"><Badge :variant="getStatusVariant(asset.status)">{{ asset.status }}</Badge></td>
                <td class="px-4 py-4 text-slate-600">{{ asset.location || '-' }}</td>
                <td class="px-4 py-4 text-right">
                  <NuxtLink :to="`/assets/${asset.id}`" class="inline-flex">
                    <Button variant="outline" size="sm" class="gap-1.5 rounded-xl">
                      <Eye class="h-3.5 w-3.5" />
                      Detail
                    </Button>
                  </NuxtLink>
                </td>
              </tr>
              <tr v-if="filteredAssets.length === 0">
                <td colspan="6" class="px-4 py-12 text-center text-sm text-slate-500">Belum ada data aset yang cocok.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>


