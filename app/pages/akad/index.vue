<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue'
import {
  ArrowUpRight,
  HandCoins,
  Plus,
  Files,
  FolderHeart,
  Landmark,
  Search,
  ChevronDown
} from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Button from '~/components/ui/button/Button.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import Input from '~/components/ui/input/Input.vue'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
import { useMauqufs } from '~/composables/useMauqufs'

const { 
  items: akadList, 
  isLoading, 
  errorMessage, 
  fetchMauqufs,
  currentPage,
  totalPages,
  totalItems 
} = useMauqufs()

const searchQuery = ref('')
const filterStatus = ref('all')
const isLoadingStats = ref(false)
const stats = ref({
  total: 0,
  thisMonth: 0,
  totalValue: 0
})

const statusOptions = [
  { value: 'all', label: 'Semua Status' },
  { value: 'draft', label: 'Draft' },
  { value: 'active', label: 'Aktif' },
  { value: 'managed', label: 'Dikelola' },
  { value: 'inactive', label: 'Tidak Aktif' }
]

const filteredAkadList = computed(() => {
  let filtered = akadList.value

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(item => 
      (item.name?.toLowerCase() || '').includes(query) ||
      (item.code?.toLowerCase() || '').includes(query) ||
      (item.location?.toLowerCase() || '').includes(query)
    )
  }

  if (filterStatus.value !== 'all') {
    filtered = filtered.filter(item => item.status === filterStatus.value)
  }

  return filtered
})

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES
})

onMounted(async () => {
  // Load Akad list - hanya kirim status parameter jika bukan 'all'
  const statusParam = filterStatus.value !== 'all' ? { status: filterStatus.value } : {}
  await fetchMauqufs(statusParam)

  // Load stats (mock for now)
  isLoadingStats.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    stats.value = {
      total: totalItems.value || 124,
      thisMonth: 12,
      totalValue: 12400000000 // 12.4B
    }
  } finally {
    isLoadingStats.value = false
  }
})

// Watch filter status perubahan
watch(filterStatus, async () => {
  const statusParam = filterStatus.value !== 'all' ? { status: filterStatus.value } : {}
  await fetchMauqufs(statusParam)
})

const getStatusBadgeVariant = (status: string) => {
  const variants: Record<string, 'success' | 'outline' | 'secondary'> = {
    'active': 'success',
    'draft': 'outline',
    'managed': 'secondary',
    'inactive': 'outline'
  }
  return variants[status] || 'outline'
}

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    'draft': 'Draft',
    'active': 'Aktif',
    'managed': 'Dikelola',
    'inactive': 'Tidak Aktif',
    'archived': 'Arsip'
  }
  return labels[status] || status
}

const refreshList = async () => {
  const statusParam = filterStatus.value !== 'all' ? { status: filterStatus.value } : {}
  await fetchMauqufs(statusParam)
}
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Manajemen Utama</p>
          <div class="flex items-center gap-3">
            <div class="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
              <FolderHeart class="h-6 w-6" />
            </div>
            <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Akta Ikrar Wakaf (AIW)</h1>
          </div>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Fase Legalisasi: Kelola pencatatan Akta Ikrar Wakaf yang melahirkan aset baru dengan mengikat Wakif, Nazhir, dan tujuan manfaat.
          </p>
          <RoleAccessNote :roles="MANAGEMENT_ROLES" />
        </div>
        <NuxtLink to="/akad/create">
          <Button class="w-fit gap-2 rounded-xl px-5 bg-emerald-600 hover:bg-emerald-700 shadow-sm transition">
            <Plus class="h-4 w-4" />
            Tambah Akad Baru
          </Button>
        </NuxtLink>
      </div>
    </section>

    <!-- Stat Cards -->
    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Akad (AIW)</p>
            <div class="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Files class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ stats.total }}</p>
          <p class="text-xs font-medium text-slate-500">Tercatat di sistem</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Akad Bulan Ini</p>
            <div class="rounded-lg bg-sky-50 p-2 text-sky-700"><FolderHeart class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">+{{ stats.thisMonth }}</p>
          <p class="text-xs font-medium text-slate-500">Permohonan baru</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Nilai Estimasi</p>
            <div class="rounded-lg bg-amber-50 p-2 text-amber-700"><Landmark class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">Rp {{ (stats.totalValue / 1_000_000_000).toFixed(1) }} M</p>
          <p class="text-xs font-medium text-slate-500">Estimasi total nilai aset</p>
        </CardContent>
      </Card>
    </section>

    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
      <CardHeader class="p-6 pb-4">
        <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Daftar Akad yang Tersimpan</h3>
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500 mt-1">Manajemen dan pemantauan dokumen administrasi</p>
          </div>
          <div class="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              @click="refreshList"
              :disabled="isLoading"
              class="rounded-lg"
            >
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent class="p-6 pt-4">
        <!-- Search & Filter -->
        <div class="mb-6 space-y-4">
          <div class="flex flex-col gap-4 md:flex-row">
            <div class="relative flex-1">
              <Search class="pointer-events-none absolute left-4 top-3 h-4 w-4 text-slate-400" />
              <Input 
                v-model="searchQuery"
                placeholder="Cari nama, kode, atau lokasi aset..."
                class="pl-10 rounded-lg"
              />
            </div>
            <div class="relative">
              <select 
                v-model="filterStatus"
                class="flex h-11 appearance-none items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
              >
                <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
              <ChevronDown class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 h-4 w-4" />
            </div>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center py-12">
          <p class="text-slate-500">Memuat data akad...</p>
        </div>

        <!-- Error State -->
        <div v-else-if="errorMessage" class="p-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
          {{ errorMessage }}
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredAkadList.length === 0" class="text-center py-12">
          <FolderHeart class="h-12 w-12 text-slate-300 mx-auto mb-3" />
          <p class="text-slate-500">Tidak ada akad yang ditemukan</p>
        </div>

        <!-- List -->
        <div v-else class="space-y-3">
          <div 
            v-for="akad in filteredAkadList" 
            :key="akad.id" 
            class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40"
          >
            <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div class="space-y-1 md:w-1/3">
                <div class="flex items-center gap-2">
                  <p class="text-base font-bold text-slate-900">{{ akad.code }}</p>
                  <Badge :variant="getStatusBadgeVariant(akad.status)" class="h-5">{{ getStatusLabel(akad.status) }}</Badge>
                </div>
                <p class="text-sm font-medium text-slate-500">{{ akad.name }}</p>
                <p class="text-xs font-medium text-slate-400">{{ akad.location || 'Lokasi tidak ditentukan' }}</p>
              </div>
              
              <div class="md:w-1/4">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Jenis Aset</p>
                <p class="text-sm font-semibold text-slate-800 capitalize">{{ akad.asset_kind || 'General' }}</p>
                <p class="text-xs font-medium text-slate-500">{{ akad.waqf_type === 'productive' ? 'Wakaf Produktif' : 'Wakaf Penggunaan' }}</p>
              </div>

              <div class="flex items-center gap-4 md:w-auto md:justify-end">
                <div class="text-right">
                  <p class="text-xs font-medium text-slate-400">Nilai Taksir</p>
                  <p class="text-sm font-semibold text-slate-700">Rp {{ ((akad.appraised_value || 0) / 1_000_000).toFixed(0) }} Jt</p>
                </div>
                <NuxtLink :to="`/mauquf/${akad.id}`">
                  <Button size="sm" variant="outline" class="gap-1.5 rounded-lg border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
                    Detail
                    <ArrowUpRight class="h-3.5 w-3.5" />
                  </Button>
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination Info -->
        <div v-if="filteredAkadList.length > 0" class="mt-6 text-center text-sm text-slate-500">
          Menampilkan {{ filteredAkadList.length }} dari {{ totalItems }} akad
        </div>
      </CardContent>
    </Card>
  </div>
</template>
