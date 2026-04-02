<script setup lang="ts">
import { PackageCheck, CalendarDays, Search, Plus, Eye } from 'lucide-vue-next'
import { useDistributionBatches } from '~/composables/useProductiveWaqfModules'
import { useProductiveWaqf } from '~/composables/useProductiveWaqf'
import Button from '~/components/ui/button/Button.vue'
import Pagination from '~/components/ui/Pagination.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Batch Distribusi – Wakaf Produktif' })

const { 
  items, isLoading, error, fetch, 
  currentPage, totalPages, totalItems, pageSize, setPage 
} = useDistributionBatches()
const { items: businesses, fetchBusinesses } = useProductiveWaqf()

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-600',
  approved: 'bg-blue-100 text-blue-700',
  distributed: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
}
const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft', approved: 'Disetujui', distributed: 'Terdistribusi', cancelled: 'Dibatalkan',
}

const formatCurrency = (val: string | number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val))

const businessFilter = ref<number | ''>('')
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

onMounted(() => Promise.all([loadData(), fetchBusinesses()]))

watch(businessFilter, () => {
  currentPage.value = 1
  loadData()
})
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-foreground">Batch Distribusi</h1>
        <p class="text-sm text-muted-foreground mt-1">Daftar batch distribusi manfaat wakaf produktif ke penerima</p>
      </div>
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
      
      <div class="flex gap-2 w-full max-w-sm">
        <div class="relative flex-1">
          <Search class="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input v-model="searchQuery" type="text" placeholder="Cari batch..." class="w-full rounded-xl border bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
        </div>
        <NuxtLink to="/distribution-batches/create">
          <Button class="gap-2 rounded-xl">
            <Plus class="h-4 w-4" />
            Tambah
          </Button>
        </NuxtLink>
      </div>
    </div>

    <div v-if="error" class="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm font-semibold text-destructive">{{ error }}</div>
    
    <div v-if="isLoading" class="flex justify-center py-16">
      <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>

    <div v-else class="space-y-6">
      <div class="rounded-2xl border bg-card overflow-hidden shadow-sm">
        <table class="w-full text-sm">
          <thead class="border-b bg-muted/30">
            <tr>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Tgl Distribusi</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">ID Usaha</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Total</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Status</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Catatan</th>
              <th class="px-4 py-3 text-center text-[11px] font-black uppercase tracking-wider text-muted-foreground w-12">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/50">
            <tr v-for="item in items" :key="item.id" class="hover:bg-muted/20 transition-colors">
              <td class="px-4 py-3">
                <div class="flex items-center gap-2">
                  <CalendarDays class="h-3.5 w-3.5 text-muted-foreground" />
                  <span class="font-semibold">{{ new Date(item.distributed_on).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-muted-foreground">Usaha #{{ item.productive_business }}</td>
              <td class="px-4 py-3 font-bold text-foreground">{{ formatCurrency(item.total_amount) }}</td>
              <td class="px-4 py-3">
                <span :class="['inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide', STATUS_COLORS[item.status]]">
                  {{ STATUS_LABELS[item.status] }}
                </span>
              </td>
              <td class="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">{{ item.notes ?? '–' }}</td>
              <td class="px-4 py-3 text-center">
                <NuxtLink :to="`/distribution-batches/${item.id}`">
                  <button class="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-all">
                    <Eye class="h-4 w-4" />
                  </button>
                </NuxtLink>
              </td>
            </tr>
            <tr v-if="items.length === 0">
              <td colspan="6" class="px-4 py-12 text-center text-sm text-muted-foreground">Belum ada batch distribusi.</td>
            </tr>
          </tbody>
        </table>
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
