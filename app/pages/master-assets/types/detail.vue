<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ChevronLeft, Save, Trash2 } from 'lucide-vue-next'
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'
import Table from '~/components/ui/table/Table.vue'
import TableHeader from '~/components/ui/table/TableHeader.vue'
import TableBody from '~/components/ui/table/TableBody.vue'
import TableRow from '~/components/ui/table/TableRow.vue'
import TableHead from '~/components/ui/table/TableHead.vue'
import TableCell from '~/components/ui/table/TableCell.vue'

definePageMeta({
  allowedRoles: ADMIN_ONLY_ROLES,
})

useHead({ title: 'Detail Asset Type' })

const route = useRoute()
const router = useRouter()
const { current, getById, updateItem, deleteItem, isLoading, error } = useAssetTypes()
const { assetCategories, assetItems, loadAssetCategories, loadAssetItems } = useReferenceData()

const isEditing = ref(false)
const isDeleting = ref(false)
const form = ref({
  category_id: '',
  name: '',
  description: '',
})

const typeId = computed(() => Number(route.query.id || 0))

const relatedItems = computed(() => {
  return assetItems.value.filter((item) => String(item.asset_type_id) === String(typeId.value))
})

const loadDetail = async () => {
  if (!typeId.value) return
  const data = await getById(typeId.value)
  if (data) {
    form.value = {
      category_id: String(data.category_id || data.category?.id || ''),
      name: data.name || '',
      description: data.description || '',
    }
    await loadAssetItems(typeId.value)
  }
}

onMounted(async () => {
  await loadAssetCategories()
  await loadDetail()
})

watch(typeId, async () => {
  await loadDetail()
})

const submitForm = async () => {
  if (!typeId.value) return
  const success = await updateItem(typeId.value, {
    category_id: Number(form.value.category_id),
    name: form.value.name.trim(),
    description: form.value.description.trim() || null,
  })

  if (success) {
    isEditing.value = false
    await loadDetail()
  }
}

const removeItem = async () => {
  if (!typeId.value) return
  if (!confirm('Yakin ingin menghapus asset type ini?')) return

  isDeleting.value = true
  const success = await deleteItem(typeId.value)
  isDeleting.value = false

  if (success) {
    router.push('/master-assets/types/list')
  }
}
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto">
    <div class="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="icon" @click="router.back()">
          <ChevronLeft class="h-5 w-5 text-slate-500" />
        </Button>
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Detail Asset Type</h1>
          <p class="text-sm font-medium text-slate-500">Kelola detail type dan lihat daftar Asset Item terkait.</p>
        </div>
      </div>
      <Button v-if="!isEditing" variant="outline" class="text-rose-600 border-rose-200 hover:bg-rose-50" :disabled="isDeleting" @click="removeItem">
        <Trash2 class="h-4 w-4 mr-2" />
        {{ isDeleting ? 'Menghapus...' : 'Hapus' }}
      </Button>
    </div>

    <div v-if="error" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
      {{ error }}
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Informasi Asset Type</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="isLoading" class="py-12 text-center text-slate-500 font-semibold">Memuat detail asset type...</div>

        <div v-else-if="!current" class="py-12 text-center text-slate-500 font-semibold">Data tidak ditemukan.</div>

        <div v-else-if="isEditing" class="space-y-5">
          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Category <span class="text-rose-500">*</span></label>
            <select
              v-model="form.category_id"
              required
              class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="" disabled>Pilih category</option>
              <option v-for="category in assetCategories" :key="category.id" :value="String(category.id)">
                {{ category.name }}
              </option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Nama Type <span class="text-rose-500">*</span></label>
            <Input v-model="form.name" required class="h-11 rounded-xl" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Deskripsi</label>
            <textarea
              v-model="form.description"
              rows="4"
              class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button variant="outline" class="rounded-xl h-11 px-6" @click="isEditing = false">Batal</Button>
            <Button class="rounded-xl h-11 px-6 gap-2" :disabled="isLoading" @click="submitForm">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Menyimpan...' : 'Simpan Perubahan' }}
            </Button>
          </div>
        </div>

        <div v-else class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Category</p>
              <p class="text-lg font-semibold text-slate-900">{{ current.category?.name || '-' }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Type</p>
              <p class="text-lg font-semibold text-slate-900">{{ current.name }}</p>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 space-y-2">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Deskripsi</p>
            <p class="text-base text-slate-700 whitespace-pre-wrap">{{ current.description || '-' }}</p>
          </div>

          <div class="pt-4 border-t border-slate-100 space-y-3">
            <h3 class="text-sm font-black uppercase tracking-wider text-slate-600">Asset Items Terkait</h3>
            <div class="overflow-hidden rounded-2xl border border-slate-200/80">
              <Table>
                <TableHeader class="bg-slate-50/60">
                  <TableRow>
                    <TableHead class="font-bold text-slate-700">Nama Item</TableHead>
                    <TableHead class="font-bold text-slate-700">Deskripsi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow v-if="relatedItems.length === 0">
                    <TableCell colspan="2" class="py-8 text-center text-slate-500">Belum ada Asset Item terkait.</TableCell>
                  </TableRow>
                  <TableRow v-for="item in relatedItems" :key="item.id" class="border-b last:border-0">
                    <TableCell class="font-semibold text-slate-900">{{ item.name }}</TableCell>
                    <TableCell class="text-sm text-slate-600">{{ item.description || '-' }}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </div>
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Kembali</Button>
            <Button class="rounded-xl h-11 px-6 gap-2" @click="isEditing = true">
              <Save class="h-4 w-4" />
              Edit
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
