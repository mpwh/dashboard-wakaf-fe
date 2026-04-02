<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ChevronLeft, Save } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { MANAGEMENT_ROLES } from '~/lib/rbac'

import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES,
})

const router = useRouter()
const { createMauquf, errorMessage, isLoading } = useMauqufs()
const { assetItems, choices, loadAssetItems, loadChoices } = useReferenceData()

const form = ref({
  code: '',
  name: '',
  asset_item_id: '' as string | number,
  asset_kind: 'general' as 'general' | 'movable' | 'immovable',
  status: 'draft' as 'draft' | 'active' | 'managed' | 'inactive' | 'archived',
  unit_count: 1,
  unit_measure: '',
  duration_type: 'perpetual' as 'perpetual' | 'term',
  waqf_type: 'usage' as 'usage' | 'productive',
  usage_category: '',
  management_status: '',
  asset_condition_status: 'unknown' as 'functional' | 'damaged' | 'unknown',
  maintenance_status: 'unknown' as 'routine' | 'rare' | 'never' | 'unknown',
  appraised_value: '' as string | number,
  barcode_code: '',
  inventory_code: '',
  is_complete: false,
  location: '',
  legal_status: '',
  description: '',
})

const submitForm = async () => {
  const success = await createMauquf({
    ...form.value,
    asset_item_id: Number(form.value.asset_item_id),
    unit_count: Number(form.value.unit_count || 1),
    appraised_value: form.value.appraised_value ? Number(form.value.appraised_value) : null,
    unit_measure: form.value.unit_measure.trim() || null,
    usage_category: form.value.usage_category.trim() || null,
    management_status: form.value.management_status.trim() || null,
    barcode_code: form.value.barcode_code.trim() || null,
    inventory_code: form.value.inventory_code.trim() || null,
    legal_status: form.value.legal_status.trim() || null,
    location: form.value.location.trim() || null,
    description: form.value.description.trim() || null,
  })
  if (success) {
    router.push('/mauquf/list')
  }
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
        <p class="text-sm font-medium text-slate-500">Isi formulir pendaftaran aset wakaf permanen/berjangka (Mauquf).</p>
      </div>
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Profil Aset</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="errorMessage" class="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {{ errorMessage }}
        </div>

        <form @submit.prevent="submitForm" class="grid gap-6 sm:grid-cols-2">
          
          <div class="space-y-1.5 sm:col-span-2">
            <label class="text-sm font-bold text-slate-700">Nama Aset Wakaf <span class="text-rose-500">*</span></label>
            <Input v-model="form.name" required placeholder="Sebutan atau nama aset wakaf..." class="h-11 rounded-xl" />
          </div>

          <div class="space-y-1.5 sm:col-span-2">
            <label class="text-sm font-bold text-slate-700">Nama Aset (Mauquf) <span class="text-rose-500">*</span></label>
            <select v-model="form.asset_item_id" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option value="" disabled>Pilih asset item</option>
              <option v-for="item in assetItems" :key="item.id" :value="item.id">{{ item.asset_type?.category?.name }} - {{ item.asset_type?.name }} - {{ item.name }}</option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Kode Aset Unik <span class="text-rose-500">*</span></label>
            <Input v-model="form.code" required placeholder="Cth: LND-001" class="h-11 rounded-xl uppercase" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Status Aset <span class="text-rose-500">*</span></label>
            <select v-model="form.status" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
              <option v-for="opt in choices?.waqf_asset_status || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Jenis Aset <span class="text-rose-500">*</span></label>
              <select v-model="form.asset_kind" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option value="general">General</option>
                <option value="movable">Movable</option>
                <option value="immovable">Immovable</option>
              </select>
            </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Skema Pemanfaatan (Tipe) <span class="text-rose-500">*</span></label>
            <select v-model="form.waqf_type" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
              <option v-for="opt in choices?.waqf_type || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Durasi Wakaf <span class="text-rose-500">*</span></label>
            <select v-model="form.duration_type" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
              <option v-for="opt in choices?.waqf_duration_type || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Jumlah Unit</label>
              <Input v-model="form.unit_count" type="number" min="1" class="h-11 rounded-xl" />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Satuan Unit</label>
              <Input v-model="form.unit_measure" placeholder="Contoh: unit, m2, set" class="h-11 rounded-xl" />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Kategori Penggunaan</label>
              <Input v-model="form.usage_category" placeholder="Contoh: pendidikan, ibadah" class="h-11 rounded-xl" />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Status Pengelolaan</label>
              <Input v-model="form.management_status" placeholder="Contoh: dikelola yayasan" class="h-11 rounded-xl" />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Kondisi Aset</label>
              <select v-model="form.asset_condition_status" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option value="functional">Masih Berfungsi</option>
                <option value="damaged">Rusak</option>
                <option value="unknown">Belum Diketahui</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Status Perawatan</label>
              <select v-model="form.maintenance_status" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option value="routine">Rutin</option>
                <option value="rare">Jarang</option>
                <option value="never">Tidak Pernah</option>
                <option value="unknown">Belum Diketahui</option>
              </select>
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Nilai Taksiran</label>
              <Input v-model="form.appraised_value" type="number" class="h-11 rounded-xl" placeholder="0" />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Barcode</label>
              <Input v-model="form.barcode_code" class="h-11 rounded-xl" placeholder="Opsional" />
            </div>

            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Kode Inventaris</label>
              <Input v-model="form.inventory_code" class="h-11 rounded-xl" placeholder="Opsional" />
            </div>

            <div class="space-y-1.5 sm:col-span-2">
              <label class="text-sm font-bold text-slate-700">Status Legal</label>
              <Input v-model="form.legal_status" placeholder="Contoh: sertifikat atas nama wakaf" class="h-11 rounded-xl" />
            </div>

          <div class="space-y-1.5 sm:col-span-2">
            <label class="text-sm font-bold text-slate-700">Alamat / Lokasi Objek Fisik (opsional)</label>
            <Input v-model="form.location" placeholder="Lokasi geografis/fisik aset..." class="h-11 rounded-xl" />
          </div>

            <div class="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
              <label class="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input v-model="form.is_complete" type="checkbox" class="h-4 w-4 rounded border-slate-300" />
                Data aset sudah lengkap
              </label>
            </div>

          <div class="space-y-1.5 sm:col-span-2">
            <label class="text-sm font-bold text-slate-700">Keterangan / Deskripsi Aset</label>
            <textarea v-model="form.description" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" placeholder="Kondisi riil, batasan wakif, dsb..." />
          </div>

          <div class="pt-6 flex justify-end gap-3 border-t border-slate-100 sm:col-span-2">
            <Button type="button" variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Batal</Button>
            <Button type="submit" class="rounded-xl h-11 px-8 gap-2 bg-indigo-600 hover:bg-indigo-700 text-white" :disabled="isLoading">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Mendaftarkan...' : 'Daftarkan Aset Mauquf' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
