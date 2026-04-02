<script setup lang="ts">
import { HandCoins, CalendarDays, Search, Plus, Eye } from 'lucide-vue-next'
import { useBenefitDistributions } from '~/composables/useProductiveWaqfModules'
import Button from '~/components/ui/button/Button.vue'
import Pagination from '~/components/ui/Pagination.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Distribusi Manfaat – Wakaf Produktif' })

const { 
  items, isLoading, error, fetch, 
  currentPage, totalPages, totalItems, pageSize, setPage 
} = useBenefitDistributions()

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-600', approved: 'bg-blue-100 text-blue-700',
  distributed: 'bg-emerald-100 text-emerald-700', cancelled: 'bg-red-100 text-red-700',
}
const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft', approved: 'Disetujui', distributed: 'Terdistribusi', cancelled: 'Dibatalkan',
}
const SOURCE_LABELS: Record<string, string> = {
  asset_direct: 'Aset Langsung', business_result: 'Hasil Usaha',
  financial_report: 'Laporan Keuangan', manual: 'Manual',
}

const formatCurrency = (val: string | number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val))

const searchQuery = ref('')
const debouncedSearch = ref('')

let timer: any
watch(searchQuery, (val) => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    debouncedSearch.value = val
    currentPage.value = 1
    fetch({ search: val })
  }, 500)
})

const handlePageChange = (page: number) => {
  setPage(page, { search: debouncedSearch.value })
}

onMounted(() => fetch())
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-foreground">Distribusi Manfaat</h1>
        <p class="text-sm text-muted-foreground mt-1">Pencatatan distribusi manfaat kepada mauquf alaih</p>
      </div>
      
      <div class="flex gap-2 w-full max-w-sm">
        <div class="relative flex-1">
          <Search class="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input v-model="searchQuery" type="text" placeholder="Cari distribusi..." class="w-full rounded-xl border bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
        </div>
        <NuxtLink to="/benefit-distributions/create">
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
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Penerima (Mauquf Alaih)</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Sumber</th>
              <th class="px-4 py-3 text-right text-[11px] font-black uppercase tracking-wider text-muted-foreground">Jumlah</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Status</th>
              <th class="px-4 py-3 text-center text-[11px] font-black uppercase tracking-wider text-muted-foreground w-12">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/50">
            <tr v-for="item in items" :key="item.id" class="hover:bg-muted/20 transition-colors">
              <td class="px-4 py-3">
                <div class="flex items-center gap-2 font-semibold">
                  <CalendarDays class="h-3.5 w-3.5 text-muted-foreground" />
                  {{ new Date(item.distributed_on).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
                </div>
              </td>
              <td class="px-4 py-3 font-semibold text-foreground">{{ item.mauquf_alaih_name ?? `ID #${item.mauquf_alaih}` }}</td>
              <td class="px-4 py-3 text-xs text-muted-foreground">{{ SOURCE_LABELS[item.source_type] ?? item.source_type }}</td>
              <td class="px-4 py-3 text-right font-black text-emerald-700">{{ formatCurrency(item.amount) }}</td>
              <td class="px-4 py-3">
                <span :class="['inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide', STATUS_COLORS[item.status]]">
                  {{ STATUS_LABELS[item.status] }}
                </span>
              </td>
              <td class="px-4 py-3 text-center">
                <NuxtLink :to="`/benefit-distributions/${item.id}`">
                  <button class="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-all">
                    <Eye class="h-4 w-4" />
                  </button>
                </NuxtLink>
              </td>
            </tr>
            <tr v-if="items.length === 0">
              <td colspan="6" class="px-4 py-12 text-center text-sm text-muted-foreground">Belum ada distribusi manfaat.</td>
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

