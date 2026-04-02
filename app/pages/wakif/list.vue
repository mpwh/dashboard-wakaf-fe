<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { Plus, Users, Search, RefreshCw, Eye, Wallet, HandCoins } from 'lucide-vue-next'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import Input from '~/components/ui/input/Input.vue'
import Table from '~/components/ui/table/Table.vue'
import TableHeader from '~/components/ui/table/TableHeader.vue'
import TableBody from '~/components/ui/table/TableBody.vue'
import TableRow from '~/components/ui/table/TableRow.vue'
import TableHead from '~/components/ui/table/TableHead.vue'
import TableCell from '~/components/ui/table/TableCell.vue'
import Pagination from '~/components/ui/Pagination.vue'

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES,
})

const { dataFilter } = useScope()
const { 
    items, isLoading, errorMessage, fetchWakifs,
    currentPage, totalPages, totalItems, pageSize, setPage
} = useWakifs()

const searchQuery = ref('')
const debouncedSearch = ref('')

let timer: any
watch(searchQuery, (val) => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    debouncedSearch.value = val
    currentPage.value = 1
    loadData()
  }, 500)
})

const loadData = async () => {
    const params: Record<string, any> = { ...dataFilter.value }
    if (debouncedSearch.value) params.search = debouncedSearch.value
    await fetchWakifs(params)
}

const handlePageChange = (page: number) => {
  setPage(page, {
    ...dataFilter.value,
    search: debouncedSearch.value
  })
}

onMounted(() => {
  loadData()
})

watch(dataFilter, () => {
    currentPage.value = 1
    loadData()
}, { deep: true })

</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Manajemen Wakif</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Daftar Wakif</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Kelola daftar lengkap wakif (baik individu maupun organisasi) beserta kontribusi dan pencatatan datanya.
          </p>
        </div>
        <div class="flex gap-2">
            <Button variant="outline" class="gap-2 rounded-xl" @click="loadData">
                <RefreshCw class="h-4 w-4" :class="{'animate-spin': isLoading}" />
                Refresh
            </Button>
            <NuxtLink to="/wakif/create">
                <Button class="gap-2 rounded-xl px-5">
                  <Plus class="h-4 w-4" />
                  Tambah Wakif
                </Button>
            </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Visual Dashboard Cards -->
    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Wakif</p>
            <div class="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Users class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ totalItems || items.length }}</p>
          <p class="text-xs font-medium text-slate-500">Wakif terdaftar (sesuai wilayah)</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Kontribusi</p>
            <div class="rounded-lg bg-sky-50 p-2 text-sky-700"><Wallet class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">Rp0</p>
          <p class="text-xs font-medium text-slate-500">Menunggu modul transaksi</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Aset Terhubung</p>
            <div class="rounded-lg bg-amber-50 p-2 text-amber-700"><HandCoins class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">-</p>
          <p class="text-xs font-medium text-slate-500">Menunggu agregasi data aset</p>
        </CardContent>
      </Card>
    </section>

    <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
      {{ errorMessage }}
    </div>

    <!-- Data Table -->
    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm overflow-hidden">
        <CardHeader class="border-b border-slate-100 p-6">
          <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
             <h3 class="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                 Data Lengkap Wakif
             </h3>
             <div class="relative w-full max-w-xs">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  v-model="searchQuery"
                  placeholder="Cari nama wakif..."
                  class="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-emerald-500 rounded-xl"
                />
             </div>
          </div>
        </CardHeader>
        <div class="overflow-x-auto">
          <Table>
            <TableHeader class="bg-slate-50/50">
              <TableRow>
                <TableHead class="font-bold text-slate-700">Nama Wakif</TableHead>
                <TableHead class="font-bold text-slate-700">Tipe</TableHead>
                <TableHead class="font-bold text-slate-700">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="isLoading">
                 <TableCell colspan="3" class="text-center py-8 text-slate-500">Memuat data wakif...</TableCell>
              </TableRow>
              <TableRow v-else-if="items.length === 0">
                 <TableCell colspan="3" class="text-center py-8 text-slate-500">Belum ada data Wakif untuk wilayah ini.</TableCell>
              </TableRow>
              <TableRow v-for="row in items" :key="row.id" class="group border-b last:border-0 hover:bg-slate-50 transition-colors">
                <TableCell class="font-semibold text-slate-900">{{ row.name }}</TableCell>
                <TableCell>
                    <Badge :variant="row.wakif_type === 'personal' ? 'default' : 'secondary'" class="capitalize">
                        {{ row.wakif_type === 'personal' ? 'Individu' : 'Kolektif' }}
                    </Badge>
                </TableCell>
                <TableCell>
                  <NuxtLink :to="`/wakif/detail?id=${row.id}`">
                      <Button size="sm" variant="outline" class="gap-1.5 rounded-lg">
                        <Eye class="h-3.5 w-3.5" />
                        Detail
                      </Button>
                  </NuxtLink>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
        
        <!-- Pagination -->
        <div class="p-4 border-t border-slate-100">
          <Pagination 
            v-if="totalPages > 1"
            :current-page="currentPage" 
            :total-pages="totalPages" 
            :total-items="totalItems"
            :page-size="pageSize"
            :is-loading="isLoading"
            @change="handlePageChange"
          />
        </div>
    </Card>
  </div>
</template>

