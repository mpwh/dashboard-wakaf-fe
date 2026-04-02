<script setup lang="ts">
import { BookOpen, ArrowUpCircle, ArrowDownCircle, Search, Plus, Eye } from 'lucide-vue-next'
import { useFundLedgers } from '~/composables/useProductiveWaqfModules'
import Button from '~/components/ui/button/Button.vue'
import Pagination from '~/components/ui/Pagination.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Buku Besar Dana – Wakaf Produktif' })

const { 
  items, isLoading, error, fetch, 
  currentPage, totalPages, totalItems, pageSize, setPage 
} = useFundLedgers()

const FUND_LABELS: Record<string, string> = {
  principal: 'Pokok', operational: 'Operasional',
  maintenance_reserve: 'Cadangan Pemeliharaan', benefit_pool: 'Pool Manfaat',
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
        <h1 class="text-2xl font-black text-foreground">Buku Besar Dana</h1>
        <p class="text-sm text-muted-foreground mt-1">Pencatatan arus dana masuk dan keluar per jenis dana produktif</p>
      </div>

      <div class="flex gap-2 w-full max-w-sm">
        <div class="relative flex-1">
          <Search class="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input v-model="searchQuery" type="text" placeholder="Cari transaksi..." class="w-full rounded-xl border bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
        </div>
        <NuxtLink to="/fund-ledgers/create">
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
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Tanggal</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Jenis Dana</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Tipe</th>
              <th class="px-4 py-3 text-right text-[11px] font-black uppercase tracking-wider text-muted-foreground">Jumlah</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Referensi</th>
              <th class="px-4 py-3 text-left text-[11px] font-black uppercase tracking-wider text-muted-foreground">Catatan</th>
              <th class="px-4 py-3 text-center text-[11px] font-black uppercase tracking-wider text-muted-foreground w-12">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border/50">
            <tr v-for="item in items" :key="item.id" class="hover:bg-muted/20 transition-colors">
              <td class="px-4 py-3 font-semibold text-foreground">
                {{ new Date(item.entry_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) }}
              </td>
              <td class="px-4 py-3 text-muted-foreground text-xs">{{ FUND_LABELS[item.fund_type] ?? item.fund_type }}</td>
              <td class="px-4 py-3">
                <div v-if="item.entry_type === 'credit'" class="flex items-center gap-1.5 text-emerald-600 font-bold text-xs">
                  <ArrowUpCircle class="h-4 w-4" /> Kredit
                </div>
                <div v-else class="flex items-center gap-1.5 text-red-600 font-bold text-xs">
                  <ArrowDownCircle class="h-4 w-4" /> Debit
                </div>
              </td>
              <td :class="['px-4 py-3 text-right font-black', item.entry_type === 'credit' ? 'text-emerald-700' : 'text-red-700']">
                {{ item.entry_type === 'debit' ? '–' : '+' }}{{ formatCurrency(item.amount) }}
              </td>
              <td class="px-4 py-3 text-xs text-muted-foreground">
                {{ item.reference_type ? `${item.reference_type} #${item.reference_id}` : '–' }}
              </td>
              <td class="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">{{ item.notes ?? '–' }}</td>
              <td class="px-4 py-3 text-center">
                <NuxtLink :to="`/fund-ledgers/${item.id}`">
                  <button class="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-all">
                    <Eye class="h-4 w-4" />
                  </button>
                </NuxtLink>
              </td>
            </tr>
            <tr v-if="items.length === 0">
              <td colspan="7" class="px-4 py-12 text-center text-sm text-muted-foreground">Belum ada entri buku besar.</td>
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

