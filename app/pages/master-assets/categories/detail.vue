<script setup lang="ts">
import { onMounted, ref } from 'vue'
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

useHead({ title: 'Detail Asset Category' })

const route = useRoute()
const router = useRouter()
const { current, getById, updateItem, deleteItem, isLoading, error } = useAssetCategories()

const isEditing = ref(false)
const isDeleting = ref(false)
const form = ref({
  name: '',
  description: '',
})

const categoryId = computed(() => Number(route.query.id || 0))

const loadDetail = async () => {
  if (!categoryId.value) return
  const data = await getById(categoryId.value)
  if (data) {
    form.value = {
      name: data.name || '',
      description: data.description || '',
    }
  }
}

onMounted(loadDetail)

const submitForm = async () => {
  if (!categoryId.value) return
  const success = await updateItem(categoryId.value, {
    name: form.value.name.trim(),
    description: form.value.description.trim() || null,
  })
  if (success) {
    isEditing.value = false
    await loadDetail()
  }
}

const removeItem = async () => {
  if (!categoryId.value) return
  if (!confirm('Yakin ingin menghapus asset category ini?')) return

  isDeleting.value = true
  const success = await deleteItem(categoryId.value)
  isDeleting.value = false

  if (success) {
    router.push('/master-assets/categories/list')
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
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Detail Asset Category</h1>
          <p class="text-sm font-medium text-slate-500">Lihat, ubah, atau hapus kategori aset.</p>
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
        <h3 class="font-bold text-slate-900">Informasi Category</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="isLoading" class="py-12 text-center text-slate-500 font-semibold">Memuat detail category...</div>

        <div v-else-if="!current" class="py-12 text-center text-slate-500 font-semibold">Data tidak ditemukan.</div>

        <div v-else-if="isEditing" class="space-y-5">
          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Nama Category <span class="text-rose-500">*</span></label>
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
          <div class="space-y-2">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Category</p>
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
