<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { Plus, Search, RefreshCw, Eye, HeartHandshake } from 'lucide-vue-next'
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
  items, isLoading, errorMessage, fetchItems,
  currentPage, totalPages, totalItems, pageSize, setPage
} = useMauqufAlaih()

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
    await fetchItems(params)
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

watch(dataFilter, () => {
    currentPage.value = 1
    loadData()
}, { deep: true })

</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-rose-100 bg-gradient-to-r from-rose-50 via-white to-orange-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-rose-700">Penerima Manfaat</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Mauquf 'Alaih</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Kelola daftar penerima manfaat wakaf baik individu maupun kelompok/institusi agar penyaluran tepat sasaran.
          </p>
        </div>
        <div class="flex gap-2">
            <Button variant="outline" class="gap-2 rounded-xl" @click="loadData">
                <RefreshCw class="h-4 w-4" :class="{'animate-spin': isLoading}" />
                Refresh
            </Button>
            <NuxtLink to="/mauquf-alaih/create">
                <Button class="gap-2 rounded-xl px-5 bg-rose-600 hover:bg-rose-700 text-white border-transparent">
                  <Plus class="h-4 w-4" />
                  Tambah Penerima
                </Button>
            </NuxtLink>
        </div>
      </div>
    </section>

    <div v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
      {{ errorMessage }}
    </div>

    <!-- Data Table -->
    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm overflow-hidden">
        <CardHeader class="border-b border-slate-100 p-6">
          <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
             <h3 class="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                 <HeartHandshake class="h-5 w-5 text-rose-600" />
                 Daftar Mauquf 'Alaih
             </h3>
             <div class="relative w-full max-w-xs">
                <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input
                  v-model="searchQuery"
                  placeholder="Cari penerima manfaat..."
                  class="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-rose-500 rounded-xl"
                />
             </div>
          </div>
        </CardHeader>
        <div class="overflow-x-auto">
          <Table>
            <TableHeader class="bg-slate-50/50">
              <TableRow>
                <TableHead class="font-bold text-slate-700">Nama Penerima</TableHead>
                <TableHead class="font-bold text-slate-700">Tipe / Kategori</TableHead>
                <TableHead class="font-bold text-slate-700">Deskripsi Riwayat</TableHead>
                <TableHead class="font-bold text-slate-700 w-[120px]">Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="isLoading">
                 <TableCell colspan="4" class="text-center py-8 text-slate-500">Memuat data penerima manfaat...</TableCell>
              </TableRow>
              <TableRow v-else-if="items.length === 0">
                 <TableCell colspan="4" class="text-center py-8 text-slate-500">Belum ada data Mauquf 'Alaih di wilayah ini.</TableCell>
              </TableRow>
              <TableRow v-for="row in items" :key="row.id" class="group border-b last:border-0 transition-colors hover:bg-slate-50">
                <TableCell class="font-bold text-slate-900">{{ row.name }}</TableCell>
                <TableCell>
                    <Badge :variant="row.mauquf_alaih_type === 'individual' ? 'default' : 'secondary'" class="capitalize text-xs font-semibold py-1">
                        {{ row.mauquf_alaih_type === 'individual' ? 'Individu / Perorangan' : 'Kelompok / Lembaga' }}
                    </Badge>
                </TableCell>
                <TableCell class="text-sm text-slate-600 max-w-xs truncate">
                    {{ row.description || '-' }}
                </TableCell>
                <TableCell>
                  <NuxtLink :to="`/mauquf-alaih/detail?id=${row.id}`">
                      <Button size="sm" variant="outline" class="gap-1.5 rounded-lg border-rose-200 text-rose-700 hover:bg-rose-50">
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

