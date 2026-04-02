<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ChevronLeft, Save } from 'lucide-vue-next'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({ allowedRoles: MANAGEMENT_ROLES })
useHead({ title: 'Tambah Mauquf' })

const router = useRouter()
const { createAsset, error, isLoading } = useAssets()
const { assetItems, choices, loadAssetItems, loadChoices } = useReferenceData()

const form = ref({
  code: '',
  name: '',
  asset_item_id: '' as string | number,
  status: 'draft' as string,
  duration_type: 'perpetual' as string,
  waqf_type: 'usage' as string,
  location: '',
  description: '',
  appraised_value: '',
  legal_status: '',
})

const submitForm = async () => {
  const success = await createAsset({
    ...form.value,
    asset_item_id: Number(form.value.asset_item_id),
    appraised_value: form.value.appraised_value ? Number(form.value.appraised_value) : null,
  } as any)

  if (success) router.push('/assets')
}

onMounted(async () => {
  await Promise.all([loadAssetItems(), loadChoices()])
})
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
    <div class="flex items-center gap-4">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ChevronLeft class="h-5 w-5 text-slate-500" />
      </Button>
      <div>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Registrasi Aset Wakaf Baru</h1>
        <p class="text-sm font-medium text-slate-500">Form backend-driven untuk membuat mauquf baru.</p>
      </div>
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Profil Aset</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="error" class="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{{ error }}</div>

        <form @submit.prevent="submitForm" class="grid gap-6 sm:grid-cols-2">
          <div class="space-y-1.5 sm:col-span-2">
            <label class="text-sm font-bold text-slate-700">Nama Aset <span class="text-rose-500">*</span></label>
            <Input v-model="form.name" required class="h-11 rounded-xl" placeholder="Sebutan aset wakaf" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Kode Aset <span class="text-rose-500">*</span></label>
            <Input v-model="form.code" required class="h-11 rounded-xl uppercase" placeholder="WAQF-001" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Asset Item <span class="text-rose-500">*</span></label>
            <select v-model="form.asset_item_id" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option value="" disabled>Pilih asset item</option>
              <option v-for="item in assetItems" :key="item.id" :value="item.id">{{ item.asset_type?.category?.name }} / {{ item.asset_type?.name }} / {{ item.name }}</option>
            </select>
          </div>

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

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Durasi</label>
            <select v-model="form.duration_type" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option v-for="opt in choices?.waqf_duration_type || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Lokasi</label>
            <Input v-model="form.location" class="h-11 rounded-xl" placeholder="Lokasi aset" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Nilai Taksiran</label>
            <Input v-model="form.appraised_value" type="number" class="h-11 rounded-xl" placeholder="0" />
          </div>

          <div class="space-y-1.5 sm:col-span-2">
            <label class="text-sm font-bold text-slate-700">Status Legal</label>
            <Input v-model="form.legal_status" class="h-11 rounded-xl" placeholder="Sertifikat / Akta / dll" />
          </div>

          <div class="space-y-1.5 sm:col-span-2">
            <label class="text-sm font-bold text-slate-700">Keterangan</label>
            <textarea v-model="form.description" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="Deskripsi aset..."></textarea>
          </div>

          <div class="pt-6 flex justify-end gap-3 border-t border-slate-100 sm:col-span-2">
            <Button type="button" variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Batal</Button>
            <Button type="submit" class="rounded-xl h-11 px-8 gap-2" :disabled="isLoading">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Mendaftarkan...' : 'Daftarkan Aset' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>

