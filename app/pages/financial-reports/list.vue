<script setup lang="ts">
import { FileBarChart, Plus, Eye, ChevronRight, TrendingUp, TrendingDown, Search } from 'lucide-vue-next'
import { useFinancialReports } from '~/composables/useProductiveWaqfModules'
import { useProductiveWaqf } from '~/composables/useProductiveWaqf'
import Button from '~/components/ui/button/Button.vue'
import Pagination from '~/components/ui/Pagination.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Laporan Keuangan – Wakaf Produktif' })

const { 
  items, isLoading, error, fetch, 
  currentPage, totalPages, totalItems, pageSize, setPage 
} = useFinancialReports()
const { items: businesses, fetchBusinesses } = useProductiveWaqf()

const REPORT_TYPE_LABELS: Record<string, string> = {
  monthly: 'Bulanan', quarterly: 'Triwulan', annual: 'Tahunan', other: 'Lainnya',
}

const formatCurrency = (val: string | number | null) => {
  if (val == null) return '–'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val))
}

const businessFilter = ref<number | ''>('')
const searchQuery = ref('')
const debouncedSearch = ref('')

// Simple debounce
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
  const params: Record<string, any> = {}
  if (businessFilter.value !== '') params.productive_business = businessFilter.value
  if (debouncedSearch.value) params.search = debouncedSearch.value
  await fetch(params)
}

const handlePageChange = (page: number) => {
  setPage(page, {
    productive_business: businessFilter.value as any,
    search: debouncedSearch.value
  })
}

onMounted(async () => {
  await Promise.all([loadData(), fetchBusinesses()])
})

watch(businessFilter, () => {
  currentPage.value = 1
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-foreground">Laporan Keuangan</h1>
        <p class="text-sm text-muted-foreground mt-1">Laporan keuangan per periode usaha wakaf produktif</p>
      </div>

      <NuxtLink to="/financial-reports/create">
        <Button class="gap-2 rounded-xl">
          <Plus class="h-4 w-4" />
          Tambah Laporan
        </Button>
      </NuxtLink>
    </div>

    <!-- Filters & Search -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-center gap-3">
        <label class="text-xs font-bold text-muted-foreground shrink-0">Filter Usaha:</label>
        <select v-model="businessFilter" class="rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white min-w-[200px]">
          <option value="">Semua Usaha</option>
          <option v-for="b in businesses" :key="b.id" :value="b.id">{{ b.name }}</option>
        </select>
      </div>
      
      <div class="relative w-full max-w-sm">
        <Search class="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <input v-model="searchQuery" type="text" placeholder="Cari laporan..." class="w-full rounded-xl border bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
      </div>
    </div>

    <div v-if="error" class="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm font-semibold text-destructive">{{ error }}</div>

    <div v-if="isLoading" class="flex justify-center py-16">
      <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>

    <div v-else class="space-y-6">
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="item in items" :key="item.id"
          class="group rounded-2xl border bg-card p-5 hover:shadow-md hover:border-primary/30 transition-all duration-200 space-y-4">
          <!-- Header -->
          <div class="flex items-start justify-between gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
              <FileBarChart class="h-5 w-5 text-blue-500" />
            </div>
            <span class="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              {{ REPORT_TYPE_LABELS[item.report_type] ?? item.report_type }}
            </span>
          </div>

          <!-- Period -->
          <div>
            <p class="text-sm font-black text-foreground">
              {{ new Date(item.period_start).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) }}
              –
              {{ new Date(item.period_end).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' }) }}
            </p>
            <p class="text-xs text-muted-foreground mt-0.5">ID Usaha: {{ item.productive_business }}</p>
          </div>

          <!-- Financial stats -->
          <div class="grid grid-cols-2 gap-3">
            <div class="rounded-xl bg-emerald-50 p-2.5">
              <p class="text-[10px] font-bold uppercase text-emerald-600">Pendapatan</p>
              <p class="text-sm font-black text-emerald-700 mt-0.5">{{ formatCurrency(item.revenue) }}</p>
            </div>
            <div class="rounded-xl bg-red-50 p-2.5">
              <p class="text-[10px] font-bold uppercase text-red-600">Pengeluaran</p>
              <p class="text-sm font-black text-red-700 mt-0.5">{{ formatCurrency(item.expense) }}</p>
            </div>
          </div>

          <div class="rounded-xl bg-primary/5 border border-primary/10 p-3 flex items-center justify-between">
            <div>
              <p class="text-[10px] font-bold uppercase text-primary/70">Laba Bisa Dibagi</p>
              <p class="text-base font-black text-primary">{{ formatCurrency(item.distributable_profit) }}</p>
            </div>
            <TrendingUp v-if="Number(item.net_profit) >= 0" class="h-5 w-5 text-emerald-500" />
            <TrendingDown v-else class="h-5 w-5 text-red-500" />
          </div>

          <!-- Action button -->
          <NuxtLink :to="`/financial-reports/${item.id}`">
            <button class="mt-4 w-full rounded-xl border border-primary/20 bg-primary/5 py-2 text-xs font-bold text-primary hover:bg-primary/10 transition-all flex items-center justify-center gap-2">
              <Eye class="h-4 w-4" />
              Lihat Detail
            </button>
          </NuxtLink>
        </div>

        <div v-if="items.length === 0" class="col-span-full rounded-2xl border border-dashed p-12 text-center text-sm text-muted-foreground">
          Belum ada laporan keuangan.
        </div>
      </div>

      <!-- Pagination -->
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
  </div>
</template>

