<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { Plus, Search, RefreshCw, Eye, SplitSquareVertical } from 'lucide-vue-next'
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import Input from '~/components/ui/input/Input.vue'
import Table from '~/components/ui/table/Table.vue'
import TableHeader from '~/components/ui/table/TableHeader.vue'
import TableBody from '~/components/ui/table/TableBody.vue'
import TableRow from '~/components/ui/table/TableRow.vue'
import TableHead from '~/components/ui/table/TableHead.vue'
import TableCell from '~/components/ui/table/TableCell.vue'
import Pagination from '~/components/ui/Pagination.vue'

definePageMeta({
  allowedRoles: ADMIN_ONLY_ROLES,
})

useHead({ title: 'Master Asset Type' })

const {
  items,
  isLoading,
  error,
  fetchItems,
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  setPage,
} = useAssetTypes()
const { assetCategories, loadAssetCategories } = useReferenceData()

const searchQuery = ref('')
const debouncedSearch = ref('')
const selectedCategoryId = ref<string>('')

let timer: ReturnType<typeof setTimeout> | null = null
watch(searchQuery, (val) => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => {
    debouncedSearch.value = val
    currentPage.value = 1
    loadData()
  }, 400)
})

watch(selectedCategoryId, () => {
  currentPage.value = 1
  loadData()
})

const loadData = async () => {
  await fetchItems({
    search: debouncedSearch.value,
    category_id: selectedCategoryId.value || null,
  })
}

const handlePageChange = (page: number) => {
  setPage(page, {
    search: debouncedSearch.value,
    category_id: selectedCategoryId.value || null,
  })
}

onMounted(async () => {
  await loadAssetCategories()
  await loadData()
})
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-blue-100 bg-gradient-to-r from-blue-50 via-white to-cyan-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-blue-700">Master Data Aset</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Asset Type</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">Kelola tipe aset per kategori dan kaitannya ke Asset Item.</p>
        </div>
        <div class="flex gap-2">
          <Button variant="outline" class="gap-2 rounded-xl" @click="loadData">
            <RefreshCw class="h-4 w-4" :class="{ 'animate-spin': isLoading }" />
            Refresh
          </Button>
          <NuxtLink to="/master-assets/types/create">
            <Button class="gap-2 rounded-xl px-5">
              <Plus class="h-4 w-4" />
              Tambah Type
            </Button>
          </NuxtLink>
        </div>
      </div>
    </section>

    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm overflow-hidden">
      <CardHeader class="border-b border-slate-100 p-6">
        <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h3 class="text-lg font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
            <SplitSquareVertical class="h-5 w-5 text-blue-700" />
            Daftar Asset Type
          </h3>

          <div class="grid w-full md:w-auto md:min-w-[560px] gap-3 md:grid-cols-[1fr,220px]">
            <div class="relative">
              <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                v-model="searchQuery"
                placeholder="Cari type/category..."
                class="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-blue-500 rounded-xl"
              />
            </div>

            <select
              v-model="selectedCategoryId"
              class="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-blue-400"
            >
              <option value="">Semua Category</option>
              <option v-for="category in assetCategories" :key="category.id" :value="String(category.id)">
                {{ category.name }}
              </option>
            </select>
          </div>
        </div>
      </CardHeader>

      <div v-if="error" class="mx-6 mt-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
        {{ error }}
      </div>

      <div class="overflow-x-auto">
        <Table>
          <TableHeader class="bg-slate-50/50">
            <TableRow>
              <TableHead class="font-bold text-slate-700">Category</TableHead>
              <TableHead class="font-bold text-slate-700">Nama Type</TableHead>
              <TableHead class="font-bold text-slate-700">Deskripsi</TableHead>
              <TableHead class="font-bold text-slate-700 w-[120px]">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-if="isLoading">
              <TableCell colspan="4" class="text-center py-10 text-slate-500">Memuat data asset type...</TableCell>
            </TableRow>
            <TableRow v-else-if="items.length === 0">
              <TableCell colspan="4" class="text-center py-10 text-slate-500">Belum ada Asset Type.</TableCell>
            </TableRow>
            <TableRow v-for="row in items" :key="row.id" class="group border-b last:border-0 hover:bg-slate-50 transition-colors">
              <TableCell class="text-sm text-slate-700">{{ row.category?.name || '-' }}</TableCell>
              <TableCell>
                <p class="font-bold text-slate-900">{{ row.name }}</p>
              </TableCell>
              <TableCell class="text-sm text-slate-600 max-w-xl">{{ row.description || '-' }}</TableCell>
              <TableCell>
                <NuxtLink :to="`/master-assets/types/detail?id=${row.id}`">
                  <Button size="sm" variant="outline" class="gap-1.5 rounded-lg">
                    <Eye class="h-3.5 w-3.5" />
                    Detail
                  </Button>
                </NuxtLink>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>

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
        <p v-else class="text-xs text-slate-500">Total data: <span class="font-semibold text-slate-700">{{ totalItems }}</span></p>
      </div>
    </Card>
  </div>
</template>
