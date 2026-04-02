<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ChevronLeft, Save, Trash2 } from 'lucide-vue-next'
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({
  allowedRoles: ADMIN_ONLY_ROLES,
})

useHead({ title: 'Detail Asset Item' })

const route = useRoute()
const router = useRouter()
const { current, getById, updateItem, deleteItem, isLoading, error } = useAssetItems()
const { assetCategories, assetTypes, loadAssetCategories, loadAssetTypes } = useReferenceData()

const isEditing = ref(false)
const isDeleting = ref(false)
const isHydratingForm = ref(false)
const form = ref({
  category_id: '',
  asset_type_id: '',
  name: '',
  description: '',
})

const itemId = computed(() => Number(route.query.id || 0))

const visibleTypes = computed(() => {
  if (!form.value.category_id) return assetTypes.value
  return assetTypes.value.filter((type) => String(type.category_id) === form.value.category_id)
})

const loadDetail = async () => {
  if (!itemId.value) return
  const data = await getById(itemId.value)
  if (data) {
    isHydratingForm.value = true
    const categoryId = String(data.asset_type?.category?.id || data.asset_type?.category_id || '')
    form.value = {
      category_id: categoryId,
      asset_type_id: String(data.asset_type_id || data.asset_type?.id || ''),
      name: data.name || '',
      description: data.description || '',
    }
    await loadAssetTypes(categoryId ? Number(categoryId) : undefined)
    isHydratingForm.value = false
  }
}

watch(
  () => form.value.category_id,
  async (value, oldValue) => {
    if (value === oldValue) return
    if (isHydratingForm.value) return
    form.value.asset_type_id = ''
    await loadAssetTypes(value ? Number(value) : undefined)
  },
)

onMounted(async () => {
  await loadAssetCategories()
  await loadDetail()
})

const submitForm = async () => {
  if (!itemId.value) return
  const success = await updateItem(itemId.value, {
    asset_type_id: Number(form.value.asset_type_id),
    name: form.value.name.trim(),
    description: form.value.description.trim() || null,
  })

  if (success) {
    isEditing.value = false
    await loadDetail()
  }
}

const removeCurrent = async () => {
  if (!itemId.value) return
  if (!confirm('Yakin ingin menghapus asset item ini?')) return

  isDeleting.value = true
  const success = await deleteItem(itemId.value)
  isDeleting.value = false

  if (success) {
    router.push('/master-assets/items/list')
  }
}
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
    <div class="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="icon" @click="router.back()">
          <ChevronLeft class="h-5 w-5 text-slate-500" />
        </Button>
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Detail Asset Item</h1>
          <p class="text-sm font-medium text-slate-500">Kelola item aset dan relasi Asset Type.</p>
        </div>
      </div>
      <Button v-if="!isEditing" variant="outline" class="text-rose-600 border-rose-200 hover:bg-rose-50" :disabled="isDeleting" @click="removeCurrent">
        <Trash2 class="h-4 w-4 mr-2" />
        {{ isDeleting ? 'Menghapus...' : 'Hapus' }}
      </Button>
    </div>

    <div v-if="error" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
      {{ error }}
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Informasi Asset Item</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="isLoading" class="py-12 text-center text-slate-500 font-semibold">Memuat detail asset item...</div>

        <div v-else-if="!current" class="py-12 text-center text-slate-500 font-semibold">Data tidak ditemukan.</div>

        <div v-else-if="isEditing" class="space-y-5">
          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Category</label>
            <select
              v-model="form.category_id"
              class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">Semua Category</option>
              <option v-for="category in assetCategories" :key="category.id" :value="String(category.id)">
                {{ category.name }}
              </option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Asset Type <span class="text-rose-500">*</span></label>
            <select
              v-model="form.asset_type_id"
              required
              class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="" disabled>Pilih asset type</option>
              <option v-for="type in visibleTypes" :key="type.id" :value="String(type.id)">
                {{ type.category?.name }} / {{ type.name }}
              </option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Nama Item <span class="text-rose-500">*</span></label>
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
              <p class="text-lg font-semibold text-slate-900">{{ current.asset_type?.category?.name || '-' }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Asset Type</p>
              <p class="text-lg font-semibold text-slate-900">{{ current.asset_type?.name || '-' }}</p>
            </div>
          </div>

          <div class="space-y-2">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Item</p>
            <p class="text-lg font-semibold text-slate-900">{{ current.name }}</p>
          </div>

          <div class="pt-4 border-t border-slate-100 space-y-2">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Deskripsi</p>
            <p class="text-base text-slate-700 whitespace-pre-wrap">{{ current.description || '-' }}</p>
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
