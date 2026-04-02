<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ArrowLeft, Save, Trash2 } from 'lucide-vue-next'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import Card from '~/components/ui/card/Card.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({ allowedRoles: MANAGEMENT_ROLES })
useHead({ title: 'Detail Mauquf' })

const route = useRoute()
const router = useRouter()
const { asset, getAsset, updateAsset, deleteAsset, isLoading, error, formatCurrency } = useAssets()
const { assetItems, choices, loadAssetItems, loadChoices } = useReferenceData()

const isEditing = ref(false)
const isDeleting = ref(false)
const form = ref<any>({
  code: '',
  name: '',
  asset_item_id: '',
  status: 'draft',
  duration_type: 'perpetual',
  waqf_type: 'usage',
  location: '',
  description: '',
  appraised_value: '',
  legal_status: '',
})

const loadData = async () => {
  const item = await getAsset(Number(route.params.id))
  if (item) {
    form.value = {
      code: item.code,
      name: item.name,
      asset_item_id: item.asset_item?.id ?? '',
      status: item.status,
      duration_type: item.duration_type ?? 'perpetual',
      waqf_type: item.waqf_type,
      location: item.location ?? '',
      description: item.description ?? '',
      appraised_value: item.appraised_value ?? '',
      legal_status: item.legal_status ?? '',
    }
  }
}

onMounted(async () => {
  await Promise.all([loadAssetItems(), loadChoices(), loadData()])
})

const submitForm = async () => {
  const success = await updateAsset(Number(route.params.id), {
    ...form.value,
    asset_item_id: Number(form.value.asset_item_id),
    appraised_value: form.value.appraised_value ? Number(form.value.appraised_value) : null,
  })
  if (success) isEditing.value = false
}

const removeAsset = async () => {
  if (!confirm('Apakah Anda yakin ingin menghapus aset ini?')) return
  isDeleting.value = true
  const success = await deleteAsset(Number(route.params.id))
  isDeleting.value = false
  if (success) router.push('/assets')
}
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-5xl mx-auto">
    <div class="flex items-center justify-between gap-4">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="icon" @click="router.back()">
          <ArrowLeft class="h-5 w-5 text-slate-500" />
        </Button>
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Detail Mauquf</h1>
          <p class="text-sm font-medium text-slate-500">Backend-driven detail dan edit aset wakaf</p>
        </div>
      </div>

      <Button v-if="!isEditing" variant="outline" class="text-rose-600 border-rose-200 hover:bg-rose-50" @click="removeAsset" :disabled="isDeleting">
        <Trash2 class="h-4 w-4 mr-2" />
        {{ isDeleting ? 'Menghapus...' : 'Hapus' }}
      </Button>
    </div>

    <div v-if="error" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{{ error }}</div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardContent class="p-6">
        <div v-if="asset" class="space-y-6">
          <div v-if="isEditing" class="space-y-5">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div class="space-y-1.5">
                <label class="text-sm font-bold text-slate-700">Kode</label>
                <Input v-model="form.code" class="h-11 rounded-xl" />
              </div>
              <div class="space-y-1.5">
                <label class="text-sm font-bold text-slate-700">Nama</label>
                <Input v-model="form.name" class="h-11 rounded-xl" />
              </div>
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Asset Item</label>
              <select v-model="form.asset_item_id" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option v-for="item in assetItems" :key="item.id" :value="item.id">{{ item.asset_type?.category?.name }} / {{ item.asset_type?.name }} / {{ item.name }}</option>
              </select>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div class="space-y-1.5">
                <label class="text-sm font-bold text-slate-700">Status</label>
                <select v-model="form.status" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <option v-for="opt in choices?.waqf_asset_status || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="text-sm font-bold text-slate-700">Tipe Wakaf</label>
                <select v-model="form.waqf_type" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <option v-for="opt in choices?.waqf_type || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div class="space-y-1.5">
                <label class="text-sm font-bold text-slate-700">Durasi</label>
                <select v-model="form.duration_type" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                  <option v-for="opt in choices?.waqf_duration_type || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>
              <div class="space-y-1.5">
                <label class="text-sm font-bold text-slate-700">Nilai Taksiran</label>
                <Input v-model="form.appraised_value" type="number" class="h-11 rounded-xl" />
              </div>
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Lokasi</label>
              <Input v-model="form.location" class="h-11 rounded-xl" />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Status Legal</label>
              <Input v-model="form.legal_status" class="h-11 rounded-xl" />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Keterangan</label>
              <textarea v-model="form.description" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"></textarea>
            </div>

            <div class="flex justify-end gap-3 border-t border-slate-100 pt-4">
              <Button variant="outline" class="rounded-xl h-11 px-6" @click="isEditing = false">Batal</Button>
              <Button class="rounded-xl h-11 px-6 gap-2" @click="submitForm" :disabled="isLoading">
                <Save class="h-4 w-4" />
                {{ isLoading ? 'Menyimpan...' : 'Simpan Perubahan' }}
              </Button>
            </div>
          </div>

          <div v-else class="space-y-6">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Kode</p>
                <p class="text-lg font-semibold text-slate-900">{{ asset.code }}</p>
              </div>
              <div class="space-y-2">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama</p>
                <p class="text-lg font-semibold text-slate-900">{{ asset.name }}</p>
              </div>
              <div class="space-y-2">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Asset Item</p>
                <p class="text-lg font-semibold text-slate-900">{{ asset.asset_item?.asset_type?.category?.name }} / {{ asset.asset_item?.asset_type?.name }} / {{ asset.asset_item?.name }}</p>
              </div>
              <div class="space-y-2">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Status</p>
                <Badge>{{ asset.status }}</Badge>
              </div>
              <div class="space-y-2">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Tipe Wakaf</p>
                <p class="text-lg font-semibold text-slate-900 capitalize">{{ asset.waqf_type }}</p>
              </div>
              <div class="space-y-2">
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Nilai Taksiran</p>
                <p class="text-lg font-semibold text-slate-900">{{ formatCurrency(asset.appraised_value) }}</p>
              </div>
            </div>

            <div class="pt-4 border-t border-slate-100 space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Lokasi</p>
              <p class="text-base text-slate-700">{{ asset.location || '-' }}</p>
            </div>

            <div class="pt-4 border-t border-slate-100 space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Deskripsi</p>
              <p class="text-base text-slate-700 whitespace-pre-wrap">{{ asset.description || '-' }}</p>
            </div>

            <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <Button variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Kembali</Button>
              <Button class="rounded-xl h-11 px-6 gap-2" @click="isEditing = true">
                <Save class="h-4 w-4" />
                Edit
              </Button>
            </div>
          </div>
        </div>

        <div v-else class="py-12 text-center text-slate-500">Data aset tidak ditemukan.</div>
      </CardContent>
    </Card>
  </div>
</template>
