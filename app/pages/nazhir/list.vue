<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { Plus, Users, Search, RefreshCw, Eye } from 'lucide-vue-next'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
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

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES,
})

const { dataFilter } = useScope()
const { 
  items, isLoading, errorMessage, fetchNazhirs,
  currentPage, totalPages, totalItems, pageSize, setPage
} = useNazhirs()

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
  await fetchNazhirs(params)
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

// Refresh when scope changes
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
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Manajemen Nazhir</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Daftar Nazhir</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Kelola daftar petugas nazhir baik individu maupun organisasi yang bertanggung jawab atas pengelolaan aset wakaf.
          </p>
        </div>
        <div class="flex gap-2">
            <Button variant="outline" class="gap-2 rounded-xl" @click="loadData">
                <RefreshCw class="h-4 w-4" :class="{'animate-spin': isLoading}" />
                Refresh
            </Button>
            <NuxtLink to="/nazhir/create">
              <Button class="gap-2 rounded-xl px-5">
                <Plus class="h-4 w-4" />
                Tambah Nazhir
              </Button>
            </NuxtLink>
        </div>
      </div>
    </section>

    <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
      {{ errorMessage }}
    </div>

    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm overflow-hidden">
      <CardHeader class="border-b border-slate-100 p-6">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
           <h3 class="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
               <Users class="h-5 w-5 text-emerald-600" />
               Data Nazhir
           </h3>
           <div class="relative w-full max-w-xs">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                v-model="searchQuery"
                placeholder="Cari nazhir..."
                class="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-emerald-500 rounded-xl"
              />
           </div>
        </div>
      </CardHeader>
      <div class="overflow-x-auto">
        <Table>
          <TableHeader class="bg-slate-50/50">
            <TableRow>
              <TableHead class="font-bold text-slate-700">Nama Nazhir</TableHead>
              <TableHead class="font-bold text-slate-700">Tipe</TableHead>
              <TableHead class="font-bold text-slate-700">Kode Lokasi</TableHead>
              <TableHead class="font-bold text-slate-700">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-if="isLoading">
               <TableCell colspan="4" class="text-center py-8 text-slate-500">Memuat data...</TableCell>
            </TableRow>
            <TableRow v-else-if="items.length === 0">
               <TableCell colspan="4" class="text-center py-8 text-slate-500">Belum ada data Nazhir yang terdaftar di wilayah ini.</TableCell>
            </TableRow>
            <tr v-for="row in items" :key="row.id" class="group border-b last:border-0 hover:bg-slate-50/50 transition-colors">
              <TableCell class="font-semibold text-slate-900">{{ row.name }}</TableCell>
              <TableCell>
                  <Badge :variant="row.nazhir_type === 'individual' ? 'default' : 'secondary'" class="capitalize">
                      {{ row.nazhir_type }}
                  </Badge>
              </TableCell>
              <TableCell class="text-slate-600">{{ row.location_code || '-' }}</TableCell>
              <TableCell>
                <NuxtLink :to="`/nazhir/detail?id=${row.id}`">
                    <Button size="sm" variant="outline" class="gap-1.5 rounded-lg">
                      <Eye class="h-3.5 w-3.5" />
                      Detail
                    </Button>
                </NuxtLink>
              </TableCell>
            </tr>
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

