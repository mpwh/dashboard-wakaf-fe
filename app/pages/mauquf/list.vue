<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { Plus, Search, RefreshCw, Eye, Package, Coins, ChevronDown } from 'lucide-vue-next'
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

const auth = useAuth()
const { dataFilter, isOrgLevel } = useScope()
const { 
  items, isLoading, errorMessage, fetchMauqufs,
  currentPage, totalPages, totalItems, pageSize, setPage
} = useMauqufs()

const assignedScopes = computed(() => auth?.assignedScopes?.value ?? [])
const branchOptions = computed(() => {
  const scopes = assignedScopes.value.filter(scope => scope.level === 'branch' && scope.branchId)
  const byBranch = new Map<string, (typeof scopes)[number]>()
  for (const scope of scopes) {
    if (!scope.branchId) continue
    if (!byBranch.has(scope.branchId)) byBranch.set(scope.branchId, scope)
  }
  return Array.from(byBranch.values())
})

const selectedBranchId = ref('')
const requiresBranchSelection = computed(() => isOrgLevel.value && branchOptions.value.length > 0)
const isWaitingBranchSelection = computed(() => requiresBranchSelection.value && !selectedBranchId.value)

const effectiveFilter = computed(() => {
  const base = { ...dataFilter.value }
  if (requiresBranchSelection.value) {
    return {
      ...base,
      branch_id: selectedBranchId.value || null,
    }
  }
  return base
})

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
    if (isWaitingBranchSelection.value) {
      items.value = []
      totalItems.value = 0
      totalPages.value = 1
      return
    }

    const params: Record<string, any> = { ...effectiveFilter.value }
    if (debouncedSearch.value) params.search = debouncedSearch.value
    await fetchMauqufs(params)
}

const handlePageChange = (page: number) => {
  if (isWaitingBranchSelection.value) return
  setPage(page, {
    ...effectiveFilter.value,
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

watch(selectedBranchId, () => {
  currentPage.value = 1
  loadData()
})

watch(requiresBranchSelection, (required) => {
  if (!required) {
    selectedBranchId.value = ''
    loadData()
  }
})

const getStatusColor = (status: string) => {
    switch(status) {
        case 'active': return 'success'
        case 'managed': return 'default'
        case 'draft': return 'secondary'
        case 'inactive': return 'warning'
        case 'archived': return 'outline'
        default: return 'outline'
    }
}
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-indigo-700">Aset Wakaf</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Daftar Mauquf</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Kelola inventaris aset wakaf (Mauquf) yang bersifat permanen maupun berjangka, baik aset sosial (usage) maupun produktif.
          </p>
        </div>
        <div class="flex gap-2">
            <Button variant="outline" class="gap-2 rounded-xl" @click="loadData">
                <RefreshCw class="h-4 w-4" :class="{'animate-spin': isLoading}" />
                Refresh
            </Button>
            <NuxtLink to="/mauquf/create">
                <Button class="gap-2 rounded-xl px-5 bg-indigo-600 hover:bg-indigo-700 text-white border-transparent">
                  <Plus class="h-4 w-4" />
                  Tambah Aset
                </Button>
            </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Visual Dashboard Cards -->
    <section class="grid gap-4 sm:grid-cols-2">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm font-outfit">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Aset Terdata</p>
            <div class="rounded-lg bg-indigo-50 p-2 text-indigo-700"><Package class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ totalItems || items.length }}</p>
          <p class="text-xs font-medium text-slate-500">Aset wakaf di wilayah ini</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm font-outfit">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Estimasi Valuasi</p>
            <div class="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Coins class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">Rp-</p>
          <p class="text-xs font-medium text-slate-500">Total appraisal aset yang di-review</p>
        </CardContent>
      </Card>
    </section>

    <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 font-outfit">
      {{ errorMessage }}
    </div>

    <Card v-if="requiresBranchSelection" class="rounded-2xl border-amber-200 bg-amber-50/60 shadow-sm">
      <CardContent class="p-4 space-y-2">
        <p class="text-xs font-black uppercase tracking-[0.16em] text-amber-700">Filter Cabang</p>
        <p class="text-sm font-medium text-amber-900">Pilih cabang terlebih dahulu sebelum data Mauquf ditampilkan.</p>
        <div class="relative max-w-md">
          <select
            v-model="selectedBranchId"
            class="flex h-11 w-full appearance-none items-center rounded-xl border border-amber-200 bg-white px-4 text-sm font-semibold text-slate-800 outline-none transition focus:border-amber-400"
          >
            <option value="">-- Pilih Cabang --</option>
            <option v-for="scope in branchOptions" :key="scope.branchId" :value="scope.branchId">
              {{ scope.branchName || scope.branchId }}
            </option>
          </select>
          <ChevronDown class="pointer-events-none absolute inset-y-0 right-0 my-auto mr-4 h-4 w-4 text-amber-500" />
        </div>
      </CardContent>
    </Card>

    <!-- Data Table -->
    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm overflow-hidden font-outfit">
        <CardHeader class="border-b border-slate-100 p-6">
          <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
             <h3 class="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                 Katalog Aset (Mauquf)
             </h3>
             <div class="relative w-full max-w-xs">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  v-model="searchQuery"
                  placeholder="Cari kode atau nama aset..."
                  class="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-indigo-500 rounded-xl"
                />
             </div>
          </div>
        </CardHeader>
        <div class="overflow-x-auto">
          <Table>
            <TableHeader class="bg-slate-50/50">
              <TableRow>
                <TableHead class="font-bold text-slate-700">Kode & Nama</TableHead>
                <TableHead class="font-bold text-slate-700">Status</TableHead>
                <TableHead class="font-bold text-slate-700">Skema Wakaf</TableHead>
                <TableHead class="font-bold text-slate-700">Durasi</TableHead>
                <TableHead class="font-bold text-slate-700">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="isLoading">
                 <TableCell colspan="5" class="text-center py-8 text-slate-500">Memuat katalog aset mauquf...</TableCell>
              </TableRow>
                <TableRow v-else-if="isWaitingBranchSelection">
                  <TableCell colspan="5" class="text-center py-8 text-amber-700 font-semibold">Pilih cabang terlebih dahulu untuk menampilkan data.</TableCell>
                </TableRow>
              <TableRow v-else-if="items.length === 0">
                 <TableCell colspan="5" class="text-center py-8 text-slate-500">Belum ada aset wakaf di wilayah ini.</TableCell>
              </TableRow>
              <TableRow v-for="row in items" :key="row.id" class="group border-b last:border-0 hover:bg-slate-50 transition-colors">
                <TableCell>
                    <p class="font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{{ row.code }}</p>
                    <p class="text-xs font-medium text-slate-500">{{ row.name }}</p>
                </TableCell>
                <TableCell>
                    <Badge :variant="getStatusColor(row.status)" class="uppercase tracking-wider text-[10px] font-black">
                        {{ row.status }}
                    </Badge>
                </TableCell>
                <TableCell>
                    <Badge variant="outline" class="capitalize text-slate-600 bg-slate-50 font-semibold">
                        {{ row.waqf_type === 'usage' ? 'Sosial (Usage)' : 'Produktif' }}
                    </Badge>
                </TableCell>
                <TableCell>
                    <span class="text-xs font-bold text-slate-600 capitalize">
                        {{ row.duration_type === 'perpetual' ? 'Selamanya' : 'Berjangka' }}
                    </span>
                    <p class="text-[10px] text-slate-400 font-medium">({{ row.duration_type === 'perpetual' ? 'Perpetual' : 'Term' }})</p>
                </TableCell>
                <TableCell>
                  <NuxtLink :to="`/mauquf/detail?id=${row.id}`">
                      <Button size="sm" variant="outline" class="gap-1.5 rounded-lg border-indigo-200 text-indigo-700 hover:bg-indigo-50">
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
            v-if="totalPages > 1 && !isWaitingBranchSelection"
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

