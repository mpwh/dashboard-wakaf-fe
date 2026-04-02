<script setup lang="ts">
import { Briefcase, Plus, RefreshCw, Eye, Trash2, TrendingUp, DollarSign, Search } from 'lucide-vue-next'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import Input from '~/components/ui/input/Input.vue'
import Table from '~/components/ui/table/Table.vue'
import TableHeader from '~/components/ui/table/TableHeader.vue'
import TableBody from '~/components/ui/table/TableBody.vue'
import TableRow from '~/components/ui/table/TableRow.vue'
import TableHead from '~/components/ui/table/TableHead.vue'
import TableCell from '~/components/ui/table/TableCell.vue'
import Pagination from '~/components/ui/Pagination.vue'

definePageMeta({ layout: 'default' })

const { dataFilter } = useScope()
const { 
    items, isLoading, errorMessage, fetchBusinesses,
    currentPage, totalPages, totalItems, pageSize, setPage,
    deleteBusiness
} = useProductiveWaqf()

const searchQuery = ref('')
const debouncedSearch = ref('')

const statusLabels: Record<string, { label: string; color: string }> = {
  planned: { label: 'Planned', color: 'bg-blue-100 text-blue-700' },
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  paused: { label: 'Paused', color: 'bg-amber-100 text-amber-700' },
  closed: { label: 'Closed', color: 'bg-slate-100 text-slate-500' },
}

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
  await fetchBusinesses(params)
}

const handlePageChange = (page: number) => {
  setPage(page, {
    ...dataFilter.value,
    search: debouncedSearch.value
  })
}

const totalCapital = computed(() => {
  return items.value.reduce((sum, item) => {
    return sum + Number(item.capital_value || 0)
  }, 0)
})

const activeCount = computed(() => items.value.filter(i => i.status === 'active').length)

const formatCurrency = (val: number | string | null) => {
  if (!val) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(val))
}

const handleDelete = async (id: number) => {
  if (!confirm('Yakin ingin menghapus usaha produktif ini?')) return
  await deleteBusiness(id)
}

onMounted(() => loadData())

watch(dataFilter, () => {
    currentPage.value = 1
    loadData()
}, { deep: true })

</script>

<template>
  <div class="space-y-6 lg:p-2 animate-in fade-in duration-500">
    <!-- Header -->
    <div class="rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-6 lg:p-8 border border-emerald-100/50 shadow-sm">
      <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">Wakaf Produktif</p>
      <h1 class="mt-1 text-3xl font-black tracking-tight text-slate-900 font-outfit">Daftar Usaha Produktif</h1>
      <p class="mt-2 text-sm text-slate-500 max-w-2xl font-medium">
        Kelola unit usaha produktif berbasis aset wakaf beserta laporan keuangan dan distribusi manfaatnya bagi yang berhak.
      </p>

      <div class="mt-4 flex flex-wrap gap-3">
        <Button
          variant="outline"
          class="gap-2 rounded-xl bg-white"
          @click="loadData"
        >
          <RefreshCw class="h-4 w-4" :class="{'animate-spin': isLoading}" /> Refresh
        </Button>
        <NuxtLink to="/productive-waqf/create">
          <Button
            class="gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-200"
          >
            <Plus class="h-4 w-4" /> Tambah Usaha
          </Button>
        </NuxtLink>
      </div>
    </div>

    <!-- Stats -->
    <div class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm font-outfit hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Total Usaha</p>
          <div class="p-2 bg-emerald-50 rounded-lg"><Briefcase class="h-5 w-5 text-emerald-600" /></div>
        </div>
        <p class="mt-2 text-3xl font-black text-slate-900">{{ totalItems || items.length }}</p>
        <p class="text-xs font-medium text-slate-400">Unit usaha terdaftar</p>
      </Card>
      <Card class="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm font-outfit hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Usaha Aktif</p>
          <div class="p-2 bg-teal-50 rounded-lg"><TrendingUp class="h-5 w-5 text-teal-600" /></div>
        </div>
        <p class="mt-2 text-3xl font-black text-teal-600">{{ activeCount }}</p>
        <p class="text-xs font-medium text-slate-400">Sedang berjalan</p>
      </Card>
      <Card class="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm font-outfit hover:shadow-md transition-shadow">
        <div class="flex items-center justify-between">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Total Modal</p>
          <div class="p-2 bg-sky-50 rounded-lg"><DollarSign class="h-5 w-5 text-sky-600" /></div>
        </div>
        <p class="mt-2 text-2xl font-black text-slate-900">{{ formatCurrency(totalCapital) }}</p>
        <p class="text-xs font-medium text-slate-400">Akumulasi modal terdaftar</p>
      </Card>
    </div>

    <!-- Table Section -->
    <Card class="rounded-3xl border border-slate-100 bg-white shadow-sm overflow-hidden font-outfit">
      <CardHeader class="border-b border-slate-100 px-6 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <h3 class="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Briefcase class="h-5 w-5 text-emerald-600" />
            Data Unit Bisnis
        </h3>
        <div class="relative w-full max-w-xs">
          <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            v-model="searchQuery"
            placeholder="Cari nama atau jenis usaha..."
            class="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-emerald-500 rounded-xl"
          />
        </div>
      </CardHeader>

      <div class="overflow-x-auto">
        <Table>
          <TableHeader class="bg-slate-50/50">
            <TableRow>
              <TableHead class="font-bold text-slate-700">Nama Usaha</TableHead>
              <TableHead class="font-bold text-slate-700">Jenis Bisnis</TableHead>
              <TableHead class="font-bold text-slate-700">Status</TableHead>
              <TableHead class="font-bold text-slate-700">Modal Terdaftar</TableHead>
              <TableHead class="font-bold text-slate-700">Aset Induk</TableHead>
              <TableHead class="font-bold text-slate-700 text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-if="isLoading">
               <TableCell colspan="6" class="text-center py-12">
                  <RefreshCw class="h-8 w-8 animate-spin mx-auto text-emerald-400 mb-2" />
                  <span class="text-slate-500 font-medium">Memuat data unit bisnis...</span>
               </TableCell>
            </TableRow>
            <TableRow v-else-if="items.length === 0">
               <TableCell colspan="6" class="text-center py-12">
                  <p class="text-slate-500 font-medium italic">Data usaha tidak ditemukan di wilayah ini.</p>
               </TableCell>
            </TableRow>
            <TableRow
              v-for="item in items"
              :key="item.id"
              class="group border-b last:border-0 hover:bg-slate-50/50 transition-colors"
            >
              <TableCell class="font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">{{ item.name }}</TableCell>
              <TableCell class="text-slate-600 font-medium">{{ item.business_type }}</TableCell>
              <TableCell>
                <Badge :class="['rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider shadow-sm', statusLabels[item.status]?.color || 'bg-slate-100 text-slate-600']">
                  {{ statusLabels[item.status]?.label || item.status }}
                </Badge>
              </TableCell>
              <TableCell class="font-bold text-slate-800">{{ formatCurrency(item.capital_value) }}</TableCell>
              <TableCell class="text-slate-500 text-xs font-medium">{{ item.primary_asset_name || '-' }}</TableCell>
              <TableCell class="text-right">
                <div class="flex items-center justify-end gap-1">
                  <NuxtLink
                    :to="`/productive-waqf/detail?id=${item.id}`"
                    class="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600"
                  >
                    <Eye class="h-4 w-4" />
                  </NuxtLink>
                  <button
                    class="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    @click="handleDelete(item.id)"
                  >
                    <Trash2 class="h-4 w-4" />
                  </button>
                </div>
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
