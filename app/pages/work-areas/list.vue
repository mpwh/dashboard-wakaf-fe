<script setup lang="ts">
import { MapPin, Plus, Pencil, Trash2, Search, RefreshCw } from 'lucide-vue-next'
import { useWorkAreas } from '~/composables/useWorkAreas'
import type { WorkAreaItem } from '~/composables/useWorkAreas'
import Pagination from '~/components/ui/Pagination.vue'
import Button from '~/components/ui/button/Button.vue'
import Input from '~/components/ui/input/Input.vue'
import Card from '~/components/ui/card/Card.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Wilayah Kerja – Wakaf Kareem' })

const { 
  items, isLoading, error, fetch, create, update, remove,
  currentPage, totalPages, totalItems, pageSize, setPage
} = useWorkAreas()

const searchQuery = ref('')
const debouncedSearch = ref('')
const showModal = ref(false)
const editTarget = ref<WorkAreaItem | null>(null)
const confirmDelete = ref<WorkAreaItem | null>(null)

const LEVEL_LABELS: Record<string, string> = {
  national: 'Nasional', regional: 'Regional', province: 'Provinsi',
  city_cluster: 'Kluster Kota', other: 'Lainnya',
}
const LEVEL_COLORS: Record<string, string> = {
  national: 'bg-purple-100 text-purple-700', regional: 'bg-blue-100 text-blue-700',
  province: 'bg-emerald-100 text-emerald-700', city_cluster: 'bg-amber-100 text-amber-700',
  other: 'bg-slate-100 text-slate-600',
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
  if (debouncedSearch.value) params.search = debouncedSearch.value
  await fetch(params)
}

const handlePageChange = (page: number) => {
  setPage(page, { search: debouncedSearch.value })
}

// Form
const form = reactive({ code: '', name: '', level: 'regional' as string, description: '' })
const isSubmitting = ref(false)

const router = useRouter()

const openCreate = () => {
  router.push('/work-areas/create')
}

const openEdit = (item: WorkAreaItem) => {
  router.push(`/work-areas/${item.id}`)
}

const handleSubmit = async () => {
  isSubmitting.value = true
  const payload = { code: form.code, name: form.name, level: form.level as any, description: form.description || null }
  const ok = editTarget.value ? await update(editTarget.value.id, payload) : await create(payload)
  isSubmitting.value = false
  if (ok) showModal.value = false
}

const handleDelete = async () => {
  if (!confirmDelete.value) return
  await remove(confirmDelete.value.id)
  confirmDelete.value = null
}

onMounted(() => loadData())

</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500">
    <!-- Header Section -->
    <section class="rounded-3xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-white to-blue-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-indigo-700">Manajemen Struktur</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Wilayah Kerja</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Kelola area kerja operasional nazhir berdasarkan hierarki wilayah (Nasional, Regional, hingga Kluster Kota).
          </p>
        </div>
        <div class="flex gap-2">
            <Button variant="outline" class="gap-2 rounded-xl" @click="loadData">
                <RefreshCw class="h-4 w-4" :class="{'animate-spin': isLoading}" />
                Refresh
            </Button>
            <Button class="gap-2 rounded-xl px-5" @click="openCreate">
              <Plus class="h-4 w-4" />
              Tambah Wilayah
            </Button>
        </div>
      </div>
    </section>

    <!-- Search & Filters -->
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div class="relative w-full max-w-sm">
        <Search class="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input 
          v-model="searchQuery" 
          placeholder="Cari nama atau kode wilayah..." 
          class="pl-9 bg-white border-slate-200 focus-visible:ring-indigo-500 rounded-xl"
        />
      </div>
    </div>

    <!-- Error -->
    <div v-if="error" class="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
      {{ error }}
    </div>

    <!-- Data Card -->
    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="bg-slate-50/50 border-b border-slate-100">
              <th class="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-500">Kode</th>
              <th class="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-500">Nama Wilayah</th>
              <th class="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-500">Tingkat</th>
              <th class="px-6 py-4 text-left text-xs font-black uppercase tracking-wider text-slate-500">Deskripsi</th>
              <th class="px-6 py-4 text-right text-xs font-black uppercase tracking-wider text-slate-500 w-[120px]">Aksi</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100">
            <template v-if="isLoading">
               <tr>
                 <td colspan="5" class="py-12 text-center text-slate-500">
                    <div class="flex flex-col items-center gap-2">
                       <RefreshCw class="h-8 w-8 animate-spin text-indigo-400" />
                       <span class="font-medium">Memuat data wilayah...</span>
                    </div>
                 </td>
               </tr>
            </template>
            <template v-else-if="items.length === 0">
               <tr>
                 <td colspan="5" class="py-12 text-center text-slate-500">Tidak ada data wilayah kerja ditemukan.</td>
               </tr>
            </template>
            <tr v-for="item in items" :key="item.id" class="group hover:bg-slate-50/50 transition-colors">
              <td class="px-6 py-4">
                <span class="font-mono text-xs font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md group-hover:bg-slate-200 transition-colors">{{ item.code }}</span>
              </td>
              <td class="px-6 py-4 font-bold text-slate-900">{{ item.name }}</td>
              <td class="px-6 py-4">
                <span :class="['inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide', LEVEL_COLORS[item.level] ?? 'bg-slate-100 text-slate-600']">
                  {{ LEVEL_LABELS[item.level] ?? item.level }}
                </span>
              </td>
              <td class="px-6 py-4 text-slate-500 text-xs max-w-xs truncate">{{ item.description ?? '–' }}</td>
              <td class="px-6 py-4">
                <div class="flex justify-end gap-1">
                  <button @click="openEdit(item)" class="rounded-lg p-2 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                    <Pencil class="h-4 w-4" />
                  </button>
                  <button @click="confirmDelete = item" class="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all">
                    <Trash2 class="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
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

    <!-- Modal Create/Edit -->
    <Teleport to="body">
      <div v-if="showModal" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
        <div class="w-full max-w-md rounded-3xl bg-white shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200">
          <div class="flex items-center gap-3 border-b px-6 py-4 bg-slate-50">
            <MapPin class="h-5 w-5 text-indigo-600" />
            <h2 class="text-base font-black text-slate-900">{{ editTarget ? 'Edit Wilayah' : 'Tambah Wilayah Baru' }}</h2>
          </div>
          <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700">Kode Wilayah <span class="text-rose-500">*</span></label>
                <Input v-model="form.code" required placeholder="Contoh: JKT-01" class="rounded-xl border-slate-200" />
              </div>
              <div class="space-y-1.5">
                <label class="text-xs font-bold text-slate-700">Tingkat Hirarki</label>
                <select v-model="form.level" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                  <option value="national">Nasional</option>
                  <option value="regional">Regional</option>
                  <option value="province">Provinsi</option>
                  <option value="city_cluster">Kluster Kota</option>
                  <option value="other">Lainnya</option>
                </select>
              </div>
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-bold text-slate-700">Nama Wilayah <span class="text-rose-500">*</span></label>
              <Input v-model="form.name" required placeholder="Contoh: Jakarta Selatan" class="rounded-xl border-slate-200" />
            </div>
            <div class="space-y-1.5">
              <label class="text-xs font-bold text-slate-700">Deskripsi (Opsional)</label>
              <textarea v-model="form.description" rows="3" placeholder="Deskripsi singkat wilayah kerja..." class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 resize-none" />
            </div>
            <div class="flex gap-3 pt-4 border-t border-slate-100">
              <Button type="button" variant="outline" @click="showModal = false" class="flex-1 rounded-xl">Batal</Button>
              <Button type="submit" :disabled="isSubmitting" class="flex-1 rounded-xl bg-indigo-600 hover:bg-indigo-700">
                {{ isSubmitting ? 'Menyimpan...' : (editTarget ? 'Perbarui Wilayah' : 'Simpan Wilayah') }}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Teleport>

    <!-- Confirm Delete -->
    <Teleport to="body">
      <div v-if="confirmDelete" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4">
        <div class="w-full max-w-sm rounded-3xl bg-white shadow-2xl p-6 space-y-4 animate-in zoom-in-95 duration-200">
          <div class="flex flex-col items-center gap-3 text-center">
            <div class="h-14 w-14 rounded-2xl bg-rose-50 flex items-center justify-center mb-2">
              <Trash2 class="h-7 w-7 text-rose-600" />
            </div>
            <h3 class="text-lg font-black text-slate-900">Hapus Wilayah Kerja?</h3>
            <p class="text-sm text-slate-500 font-medium">Wilayah <strong>{{ confirmDelete.name }}</strong> ({{ confirmDelete.code }}) akan dihapus secara permanen dari sistem.</p>
          </div>
          <div class="flex gap-3 pt-2">
            <Button variant="outline" @click="confirmDelete = null" class="flex-1 rounded-xl">Batal</Button>
            <Button @click="handleDelete" class="flex-1 rounded-xl bg-rose-600 hover:bg-rose-700">Ya, Hapus</Button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

