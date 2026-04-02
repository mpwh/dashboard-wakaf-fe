<script setup lang="ts">
import { ArrowLeft, Briefcase, DollarSign, FileText, BarChart3, Users, Calendar, TrendingUp, ArrowUpCircle, ArrowDownCircle } from 'lucide-vue-next'

definePageMeta({ layout: 'default' })

const route = useRoute()
const productiveWaqf = useProductiveWaqf()
const fundLedger = useFundLedgers()

const businessId = computed(() => Number(route.query.id))
const business = ref<any>(null)
const activeTab = ref<'overview' | 'financial' | 'ledger' | 'distribution'>('overview')
const ledgerFundType = ref('')
const ledgerEntryType = ref('')

const FUND_LABELS: Record<string, string> = {
  principal: 'Pokok',
  operational: 'Operasional',
  maintenance_reserve: 'Cadangan Pemeliharaan',
  benefit_pool: 'Pool Manfaat',
}

const ENTRY_LABELS: Record<string, string> = {
  debit: 'Debit',
  credit: 'Kredit',
}

const tabs = [
  { key: 'overview', label: 'Ringkasan', icon: Briefcase },
  { key: 'financial', label: 'Laporan Keuangan', icon: BarChart3 },
  { key: 'ledger', label: 'Buku Besar', icon: FileText },
  { key: 'distribution', label: 'Distribusi', icon: Users },
]

const statusLabels: Record<string, { label: string; color: string }> = {
  planned: { label: 'Planned', color: 'bg-blue-100 text-blue-700' },
  active: { label: 'Active', color: 'bg-emerald-100 text-emerald-700' },
  paused: { label: 'Paused', color: 'bg-amber-100 text-amber-700' },
  closed: { label: 'Closed', color: 'bg-slate-100 text-slate-500' },
}

const formatCurrency = (val: number | string | null) => {
  if (!val) return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(Number(val))
}

const formatDate = (val: string | null) => {
  if (!val) return '-'
  return new Date(val).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
}

onMounted(async () => {
  if (!businessId.value) return navigateTo('/productive-waqf/list')
  business.value = await productiveWaqf.getBusiness(businessId.value)
  if (!business.value) return navigateTo('/productive-waqf/list')
  await loadLedgerData()
})

const loadLedgerData = async () => {
  if (!businessId.value) return
  const params: Record<string, string | number> = {
    productive_business: businessId.value,
  }
  if (ledgerFundType.value) params.fund_type = ledgerFundType.value
  if (ledgerEntryType.value) params.entry_type = ledgerEntryType.value
  await fundLedger.fetch(params)
}

watch([ledgerFundType, ledgerEntryType], () => {
  fundLedger.currentPage.value = 1
  loadLedgerData()
})

const handleLedgerPageChange = (page: number) => {
  const params: Record<string, string | number> = {
    productive_business: businessId.value,
  }
  if (ledgerFundType.value) params.fund_type = ledgerFundType.value
  if (ledgerEntryType.value) params.entry_type = ledgerEntryType.value
  fundLedger.setPage(page, params)
}
</script>

<template>
  <div class="space-y-6 p-6 lg:p-8">
    <!-- Loading -->
    <div v-if="productiveWaqf.isLoading.value" class="flex items-center justify-center py-32">
      <div class="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
    </div>

    <template v-else-if="business">
      <!-- Header -->
      <div class="rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-6 lg:p-8">
        <NuxtLink to="/productive-waqf/list" class="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 transition hover:text-emerald-800">
          <ArrowLeft class="h-4 w-4" /> Kembali ke Daftar
        </NuxtLink>
        <div class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">Detail Usaha Produktif</p>
            <h1 class="mt-1 text-3xl font-black tracking-tight text-slate-900">{{ business.name }}</h1>
            <div class="mt-2 flex flex-wrap items-center gap-3">
              <span :class="['rounded-full px-3 py-1 text-xs font-bold', statusLabels[business.status]?.color]">
                {{ statusLabels[business.status]?.label || business.status }}
              </span>
              <span class="text-sm text-slate-500">{{ business.business_type }}</span>
            </div>
          </div>
          <div class="text-right">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Modal</p>
            <p class="text-2xl font-black text-emerald-700">{{ formatCurrency(business.capital_value) }}</p>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="flex gap-1 rounded-xl bg-slate-100 p-1">
        <button
          v-for="tab in tabs"
          :key="tab.key"
          :class="['flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition',
            activeTab === tab.key ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700']"
          @click="activeTab = tab.key as any"
        >
          <component :is="tab.icon" class="h-4 w-4" />
          {{ tab.label }}
        </button>
      </div>

      <!-- Tab: Overview -->
      <div v-if="activeTab === 'overview'" class="space-y-6">
        <!-- Info Cards -->
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="rounded-2xl border bg-white p-5 shadow-sm">
            <Calendar class="h-5 w-5 text-emerald-400" />
            <p class="mt-2 text-xs font-bold uppercase tracking-wider text-slate-400">Mulai</p>
            <p class="text-sm font-semibold text-slate-900">{{ formatDate(business.start_date) }}</p>
          </div>
          <div class="rounded-2xl border bg-white p-5 shadow-sm">
            <Calendar class="h-5 w-5 text-amber-400" />
            <p class="mt-2 text-xs font-bold uppercase tracking-wider text-slate-400">Berakhir</p>
            <p class="text-sm font-semibold text-slate-900">{{ formatDate(business.end_date) }}</p>
          </div>
          <div class="rounded-2xl border bg-white p-5 shadow-sm">
            <TrendingUp class="h-5 w-5 text-blue-400" />
            <p class="mt-2 text-xs font-bold uppercase tracking-wider text-slate-400">Laporan Keuangan</p>
            <p class="text-2xl font-black text-slate-900">{{ business.financial_reports?.length || 0 }}</p>
          </div>
          <div class="rounded-2xl border bg-white p-5 shadow-sm">
            <Users class="h-5 w-5 text-purple-400" />
            <p class="mt-2 text-xs font-bold uppercase tracking-wider text-slate-400">Distribusi Batch</p>
            <p class="text-2xl font-black text-slate-900">{{ business.distribution_batches?.length || 0 }}</p>
          </div>
        </div>

        <!-- Description -->
        <div v-if="business.description" class="rounded-2xl border bg-white p-6 shadow-sm">
          <h3 class="text-sm font-bold uppercase tracking-wider text-slate-400">Deskripsi</h3>
          <p class="mt-2 text-sm leading-relaxed text-slate-700">{{ business.description }}</p>
        </div>

        <!-- Aset Terkait -->
        <div class="rounded-2xl border bg-white p-6 shadow-sm">
          <h3 class="text-sm font-bold uppercase tracking-wider text-slate-400">Aset Wakaf Terkait</h3>
          <div v-if="business.waqf_assets?.length" class="mt-3 space-y-2">
            <div v-for="asset in business.waqf_assets" :key="asset.waqf_asset_id" class="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <div>
                <p class="text-sm font-semibold text-slate-900">{{ asset.waqf_asset_name }} <span class="text-slate-400">({{ asset.waqf_asset_code }})</span></p>
                <p class="text-xs text-slate-500">Role: {{ asset.asset_role }} {{ asset.is_primary ? '• Primary' : '' }}</p>
              </div>
            </div>
          </div>
          <p v-else class="mt-3 text-sm text-slate-400">Belum ada aset terkait.</p>
        </div>

        <!-- Allocation Rules -->
        <div class="rounded-2xl border bg-white p-6 shadow-sm">
          <h3 class="text-sm font-bold uppercase tracking-wider text-slate-400">Aturan Alokasi Manfaat</h3>
          <div v-if="business.allocation_rules?.length" class="mt-3 space-y-2">
            <div v-for="rule in business.allocation_rules" :key="rule.id" class="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
              <div>
                <p class="text-sm font-semibold text-slate-900">{{ rule.label }}</p>
                <p class="text-xs text-slate-500">Target: {{ rule.allocation_target }} {{ rule.mauquf_alaih_name ? `• ${rule.mauquf_alaih_name}` : '' }}</p>
              </div>
              <span class="rounded-full bg-emerald-100 px-3 py-1 text-sm font-bold text-emerald-700">{{ rule.percentage }}%</span>
            </div>
          </div>
          <p v-else class="mt-3 text-sm text-slate-400">Belum ada aturan alokasi.</p>
        </div>
      </div>

      <!-- Tab: Financial Reports -->
      <div v-if="activeTab === 'financial'" class="rounded-2xl border bg-white shadow-sm">
        <div class="border-b px-6 py-4">
          <h3 class="text-lg font-bold text-slate-900">Laporan Keuangan</h3>
        </div>
        <div v-if="business.financial_reports?.length" class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-400">
                <th class="px-6 py-3">Tipe</th>
                <th class="px-6 py-3">Periode</th>
                <th class="px-6 py-3">Pendapatan</th>
                <th class="px-6 py-3">Biaya</th>
                <th class="px-6 py-3">Laba Bersih</th>
                <th class="px-6 py-3">Distributable</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="report in business.financial_reports" :key="report.id" class="border-b hover:bg-slate-50/60">
                <td class="px-6 py-3 font-semibold capitalize">{{ report.report_type }}</td>
                <td class="px-6 py-3 text-slate-600">{{ formatDate(report.period_start) }} - {{ formatDate(report.period_end) }}</td>
                <td class="px-6 py-3 text-emerald-600 font-medium">{{ formatCurrency(report.revenue) }}</td>
                <td class="px-6 py-3 text-red-500 font-medium">{{ formatCurrency(report.expense) }}</td>
                <td class="px-6 py-3 font-bold">{{ formatCurrency(report.net_profit) }}</td>
                <td class="px-6 py-3 font-bold text-emerald-700">{{ formatCurrency(report.distributable_profit) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="py-12 text-center text-sm text-slate-400">Belum ada laporan keuangan.</div>
      </div>

      <!-- Tab: Fund Ledger -->
      <div v-if="activeTab === 'ledger'" class="rounded-2xl border bg-white shadow-sm overflow-hidden">
        <div class="border-b px-6 py-4">
          <h3 class="text-lg font-bold text-slate-900">Buku Besar Dana (Fund Ledger)</h3>
          <p class="mt-1 text-sm text-slate-500">Arus dana usaha produktif ini berdasarkan jenis dana dan tipe entri.</p>
        </div>

        <div class="px-6 py-4 border-b bg-slate-50/40">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div class="space-y-1">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Filter Jenis Dana</label>
              <select v-model="ledgerFundType" class="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400">
                <option value="">Semua Jenis Dana</option>
                <option value="principal">Pokok</option>
                <option value="operational">Operasional</option>
                <option value="maintenance_reserve">Cadangan Pemeliharaan</option>
                <option value="benefit_pool">Pool Manfaat</option>
              </select>
            </div>
            <div class="space-y-1">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Filter Tipe Entri</label>
              <select v-model="ledgerEntryType" class="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-100 focus:border-emerald-400">
                <option value="">Semua Tipe</option>
                <option value="credit">Kredit</option>
                <option value="debit">Debit</option>
              </select>
            </div>
            <div class="space-y-1">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Ringkasan</label>
              <div class="h-10 rounded-xl bg-white border border-slate-200 px-3 flex items-center text-sm text-slate-600">
                {{ fundLedger.totalItems.value }} entri ditemukan
              </div>
            </div>
          </div>
        </div>

        <div v-if="fundLedger.error.value" class="m-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {{ fundLedger.error.value }}
        </div>

        <div v-if="fundLedger.isLoading.value" class="flex items-center justify-center py-16">
          <div class="h-8 w-8 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
        </div>

        <div v-else-if="fundLedger.items.value.length" class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-400">
                <th class="px-6 py-3">Tanggal</th>
                <th class="px-6 py-3">Jenis Dana</th>
                <th class="px-6 py-3">Tipe</th>
                <th class="px-6 py-3 text-right">Jumlah</th>
                <th class="px-6 py-3">Referensi</th>
                <th class="px-6 py-3">Catatan</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in fundLedger.items.value" :key="entry.id" class="border-b hover:bg-slate-50/70">
                <td class="px-6 py-3 font-medium">{{ formatDate(entry.entry_date) }}</td>
                <td class="px-6 py-3 text-slate-600">{{ FUND_LABELS[entry.fund_type] || entry.fund_type }}</td>
                <td class="px-6 py-3">
                  <span v-if="entry.entry_type === 'credit'" class="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                    <ArrowUpCircle class="h-3.5 w-3.5" /> {{ ENTRY_LABELS[entry.entry_type] }}
                  </span>
                  <span v-else class="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-700">
                    <ArrowDownCircle class="h-3.5 w-3.5" /> {{ ENTRY_LABELS[entry.entry_type] }}
                  </span>
                </td>
                <td :class="['px-6 py-3 text-right font-black', entry.entry_type === 'credit' ? 'text-emerald-700' : 'text-rose-700']">
                  {{ entry.entry_type === 'credit' ? '+' : '-' }}{{ formatCurrency(entry.amount) }}
                </td>
                <td class="px-6 py-3 text-xs text-slate-500">
                  {{ entry.reference_type ? `${entry.reference_type} #${entry.reference_id || '-'}` : '-' }}
                </td>
                <td class="px-6 py-3 text-xs text-slate-500 max-w-[280px] truncate">{{ entry.notes || '-' }}</td>
              </tr>
            </tbody>
          </table>

          <div class="p-4 border-t border-slate-100">
            <Pagination
              v-if="fundLedger.totalPages.value > 1"
              :current-page="fundLedger.currentPage.value"
              :total-pages="fundLedger.totalPages.value"
              :total-items="fundLedger.totalItems.value"
              :page-size="fundLedger.pageSize.value"
              :is-loading="fundLedger.isLoading.value"
              @change="handleLedgerPageChange"
            />
          </div>
        </div>

        <div v-else class="py-12 text-center text-sm text-slate-400">Belum ada entri buku besar untuk usaha ini.</div>
      </div>

      <!-- Tab: Distribution -->
      <div v-if="activeTab === 'distribution'" class="rounded-2xl border bg-white shadow-sm">
        <div class="border-b px-6 py-4">
          <h3 class="text-lg font-bold text-slate-900">Distribusi Manfaat (Batch)</h3>
        </div>
        <div v-if="business.distribution_batches?.length" class="overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead>
              <tr class="border-b bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-400">
                <th class="px-6 py-3">Tanggal</th>
                <th class="px-6 py-3">Total</th>
                <th class="px-6 py-3">Status</th>
                <th class="px-6 py-3">Catatan</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="batch in business.distribution_batches" :key="batch.id" class="border-b hover:bg-slate-50/60">
                <td class="px-6 py-3 font-medium">{{ formatDate(batch.distributed_on) }}</td>
                <td class="px-6 py-3 font-bold text-emerald-700">{{ formatCurrency(batch.total_amount) }}</td>
                <td class="px-6 py-3">
                  <span :class="['rounded-full px-2.5 py-1 text-xs font-bold',
                    batch.status === 'distributed' ? 'bg-emerald-100 text-emerald-700' :
                    batch.status === 'approved' ? 'bg-blue-100 text-blue-700' :
                    batch.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                    'bg-slate-100 text-slate-600']">
                    {{ batch.status }}
                  </span>
                </td>
                <td class="px-6 py-3 text-slate-500">{{ batch.notes || '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="py-12 text-center text-sm text-slate-400">Belum ada batch distribusi.</div>
      </div>
    </template>
  </div>
</template>
