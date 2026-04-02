<script setup lang="ts">
import { Calculator, Plus, Eye, Search, FileText } from 'lucide-vue-next'
import { useProfitAllocations, type ProfitAllocationDecisionItem } from '~/composables/useProductiveWaqfModules'
import { useProductiveWaqf } from '~/composables/useProductiveWaqf'
import Button from '~/components/ui/button/Button.vue'
import Pagination from '~/components/ui/Pagination.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Keputusan Alokasi Laba - Wakaf Produktif' })

const {
  items, isLoading, error, fetch,
  currentPage, totalPages, totalItems, pageSize, setPage
} = useProfitAllocations()
const { items: businesses, fetchBusinesses } = useProductiveWaqf()

const businessFilter = ref<number | ''>('')
const searchQuery = ref('')
const debouncedSearch = ref('')

const formatCurrency = (val: string | number | null) => {
  if (val == null) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val))
}

const formatDateTime = (val: string | null) => {
  if (!val) return '-'
  return new Date(val).toLocaleString('id-ID', {
    year: 'numeric', month: 'short', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

const getBusinessName = (item: ProfitAllocationDecisionItem) => {
  return item.financial_report_summary?.productive_business_name ?? `Laporan #${item.financial_report_id}`
}

const getPeriodSummary = (item: ProfitAllocationDecisionItem) => {
  const summary = item.financial_report_summary
  if (!summary) return '-'
  const start = new Date(summary.period_start).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
  const end = new Date(summary.period_end).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
  return `${start} - ${end}`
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
  const params: Record<string, any> = {}
  if (businessFilter.value !== '') params.financial_report__productive_business = businessFilter.value
  if (debouncedSearch.value) params.search = debouncedSearch.value
  await fetch(params)
}

const handlePageChange = (page: number) => {
  const params: Record<string, any> = { search: debouncedSearch.value }
  if (businessFilter.value !== '') params.financial_report__productive_business = businessFilter.value
  setPage(page, params)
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
        <h1 class="text-2xl font-black text-foreground">Keputusan Alokasi Laba</h1>
        <p class="text-sm text-muted-foreground mt-1">Pemisahan laba ke cadangan dan distribusi berdasarkan laporan keuangan</p>
      </div>
      <NuxtLink to="/profit-allocation-decisions/create">
        <Button class="gap-2 rounded-xl">
          <Plus class="h-4 w-4" />
          Tambah Keputusan
        </Button>
      </NuxtLink>
    </div>

    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="flex items-center gap-3">
        <label class="text-xs font-bold text-muted-foreground shrink-0">Filter Usaha:</label>
        <select v-model="businessFilter" class="rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 bg-white min-w-[220px]">
          <option value="">Semua Usaha</option>
          <option v-for="b in businesses" :key="b.id" :value="b.id">{{ b.name }}</option>
        </select>
      </div>

      <div class="relative w-full max-w-sm">
        <Search class="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <input v-model="searchQuery" type="text" placeholder="Cari alasan/alokasi..." class="w-full rounded-xl border bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
      </div>
    </div>

    <div v-if="error" class="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm font-semibold text-destructive">
      {{ error }}
    </div>

    <div v-if="isLoading" class="flex justify-center py-16">
      <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>

    <div v-else class="space-y-6">
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div
          v-for="item in items"
          :key="item.id"
          class="group rounded-2xl border bg-card p-5 hover:shadow-md hover:border-primary/30 transition-all duration-200"
        >
          <div class="flex items-start justify-between gap-3">
            <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50">
              <Calculator class="h-5 w-5 text-blue-600" />
            </div>
            <NuxtLink :to="`/profit-allocation-decisions/${item.id}`" class="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-all">
              <Eye class="h-4 w-4" />
            </NuxtLink>
          </div>

          <div class="mt-3 space-y-1">
            <p class="text-sm font-black text-foreground">{{ getBusinessName(item) }}</p>
            <p class="text-xs text-muted-foreground">Periode: {{ getPeriodSummary(item) }}</p>
          </div>

          <div class="mt-4 grid grid-cols-1 gap-2">
            <div class="rounded-xl bg-emerald-50 px-3 py-2">
              <p class="text-[10px] font-bold uppercase tracking-wide text-emerald-700">Laba Bersih</p>
              <p class="text-sm font-black text-emerald-800">{{ formatCurrency(item.net_profit_amount) }}</p>
            </div>
            <div class="grid grid-cols-2 gap-2">
              <div class="rounded-xl bg-amber-50 px-3 py-2">
                <p class="text-[10px] font-bold uppercase tracking-wide text-amber-700">Cadangan</p>
                <p class="text-xs font-black text-amber-800">{{ formatCurrency(item.allocated_to_reserve) }}</p>
              </div>
              <div class="rounded-xl bg-teal-50 px-3 py-2">
                <p class="text-[10px] font-bold uppercase tracking-wide text-teal-700">Distribusi</p>
                <p class="text-xs font-black text-teal-800">{{ formatCurrency(item.allocated_to_distribution) }}</p>
              </div>
            </div>
          </div>

          <div class="mt-4 space-y-1">
            <p class="text-[10px] font-bold uppercase tracking-wide text-slate-500">Alasan Keputusan</p>
            <p class="text-xs text-slate-600 line-clamp-2">{{ item.decision_reason || '-' }}</p>
          </div>

          <div class="mt-4 flex items-center justify-between text-[11px] text-slate-500">
            <span class="inline-flex items-center gap-1"><FileText class="h-3.5 w-3.5" />Laporan #{{ item.financial_report_id }}</span>
            <span>{{ formatDateTime(item.approved_at) }}</span>
          </div>
        </div>

        <div v-if="items.length === 0" class="col-span-full rounded-2xl border border-dashed p-12 text-center text-sm text-muted-foreground">
          Belum ada keputusan alokasi laba.
        </div>
      </div>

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
