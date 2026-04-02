<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  ChevronDown,
  AlertCircle,
  Plus,
  X,
  Star,
  Briefcase,
  Boxes,
  HeartHandshake,
  FolderHeart,
  FileText,
  Sliders,
  CheckCircle,
  Users,
  Shield
} from 'lucide-vue-next'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
import { useAkads } from '~/composables/useAkads'
import { useMauqufs } from '~/composables/useMauqufs'

import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Button from '~/components/ui/button/Button.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES
})

const {
  currentStep,
  formData,
  steps,
  totalSteps,
  progressPercentage,
  stepCompletion,
  canProceedToNextStep,
  nextStep,
  prevStep,
  goToStep,
  errorMessage,
  isSubmitting,
  validationErrors,
  addWakif,
  removeWakif,
  addNazhir,
  removeNazhir,
  setWakifPrimary,
  setNazhirPrimary,
  submitForm
} = useAkads()

const { items: mauqufItems } = useMauqufs()
const asetCategories = ref<any[]>([])
const asetTypes = ref<any[]>([])
const asetItems = ref<any[]>([])
const isLoadingRefs = ref(false)

const isSuccess = ref(false)
const successMessage = ref('')

// Asset kind options
const assetKindOptions = [
  { value: 'general', label: 'Aset Umum' },
  { value: 'movable', label: 'Aset Bergerak' },
  { value: 'immovable', label: 'Aset Tidak Bergerak' }
]

const conditionStatusOptions = [
  { value: 'functional', label: 'Berfungsi Baik' },
  { value: 'damaged', label: 'Rusak / Perbaikan' },
  { value: 'unknown', label: 'Kondisi Tidak Diketahui' }
]

const maintenanceStatusOptions = [
  { value: 'routine', label: 'Perawatan Rutin' },
  { value: 'rare', label: 'Jarang Dirawat' },
  { value: 'never', label: 'Tidak Pernah Dirawat' },
  { value: 'unknown', label: 'Status Tidak Diketahui' }
]

onMounted(async () => {
  isLoadingRefs.value = true
  try {
    const apiFetch = useApi()
    const [cats, types, items] = await Promise.all([
      apiFetch('/api/master/asset-categories/').catch(() => ({})),
      apiFetch('/api/master/asset-types/').catch(() => ({})),
      apiFetch('/api/master/asset-items/').catch(() => ({}))
    ])

    asetCategories.value = cats?.results || cats?.data || []
    asetTypes.value = types?.results || types?.data || []
    asetItems.value = items?.results || items?.data || []
  } catch (error) {
    console.error('Error loading reference data:', error)
  } finally {
    isLoadingRefs.value = false
  }
})

const loadItemsByType = async () => {
  if (!formData.value.asetType) return
  try {
    const apiFetch = useApi()
    const response = await apiFetch(`/api/master/asset-items/?asset_type_id=${formData.value.asetType}`)
    asetItems.value = response?.results || response?.data || []
  } catch (error) {
    console.error('Error loading asset items:', error)
  }
}

// Reload items ketika asetType berubah
watch(() => formData.value.asetType, () => {
  if (formData.value.asetType) {
    loadItemsByType()
  }
})

const filteredAsetTypes = computed(() => {
  if (!formData.value.asetCategory) return []
  const categoryId = parseInt(formData.value.asetCategory)
  return asetTypes.value.filter(t => t.category_id === categoryId || t.category?.id === categoryId)
})

const filteredAsetItems = computed(() => {
  if (!formData.value.asetType) return []
  const typeId = parseInt(formData.value.asetType)
  return asetItems.value.filter(i => i.asset_type_id === typeId || i.asset_type?.id === typeId)
})

const getErrorMessage = (field: string) => {
  return validationErrors.value.find(e => e.field === field)?.message
}

const handleSubmit = async () => {
  console.log('Submitting form...')
  const result = await submitForm()
  
  if (!result) {
    console.error('submitForm returned undefined')
    return
  }

  if (result.success) {
    isSuccess.value = true
    successMessage.value = `Akad berhasil disimpan dengan ID aset: ${result.assetId}`
    setTimeout(() => {
      navigateTo('/akad')
    }, 2000)
  } else {
    console.error('Form submission failed:', result.error)
    // Error akan ditampilkan di error alert karena errorMessage.value sudah di-set di composable
    // Scroll ke top untuk lihat error message
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500 pb-20">
    <!-- Success Alert -->
    <Transition name="fade">
      <div v-if="isSuccess" class="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <div class="rounded-2xl border border-emerald-200 bg-white p-8 shadow-lg text-center space-y-4 max-w-sm">
          <CheckCircle class="h-16 w-16 text-emerald-600 mx-auto" />
          <h2 class="text-2xl font-bold text-slate-900">Akad Berhasil Disimpan!</h2>
          <p class="text-sm text-slate-600">{{ successMessage }}</p>
          <p class="text-xs text-slate-500">Mengalihkan ke menu Akad...</p>
        </div>
      </div>
    </Transition>

    <!-- Header Section -->
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Workspace</p>
          <div class="flex items-center gap-3">
            <NuxtLink to="/akad">
              <Button variant="outline" size="icon" class="h-11 w-11 rounded-full border-slate-200 bg-white hover:bg-slate-50 transition-all text-slate-500 hover:text-emerald-700">
                <ChevronLeft class="h-5 w-5" />
              </Button>
            </NuxtLink>
            <div class="rounded-full bg-emerald-100 p-2.5 text-emerald-700 shadow-sm shadow-emerald-100">
              <FolderHeart class="h-6 w-6" />
            </div>
            <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Formulir Akad Ikrar Wakaf (AIW)</h1>
          </div>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Formulir legal untuk mengesahkan ikrar wakaf (Akad) dan melahirkan aset wakaf baru. Semua field wajib diisi untuk akad yang sempurna.
          </p>
          <RoleAccessNote :roles="MANAGEMENT_ROLES" />
        </div>
      </div>
    </section>

    <!-- Compact Modern Stepper -->
    <section class="max-w-4xl mx-auto mb-6">
      <div class="flex items-center justify-between gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <template v-for="(step, index) in steps" :key="step.id">
          <!-- Step Item -->
          <button
            type="button"
            @click="goToStep(step.id as any)"
            class="flex items-center gap-2 transition-all duration-300 cursor-pointer"
            :class="[
              currentStep === step.id ? 'opacity-100' : 'opacity-70',
              currentStep < step.id ? 'grayscale opacity-50' : ''
            ]"
          >
            <div 
              class="flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-4 transition-all duration-500"
              :class="[
                currentStep === step.id ? 'bg-emerald-50 border border-emerald-200/60 shadow-sm' : 'bg-transparent'
              ]"
            >
              <div 
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-black transition-all duration-500"
                :class="[
                  currentStep === step.id ? 'bg-emerald-600 text-white shadow-md shadow-emerald-200 scale-105' : 
                  currentStep > step.id ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400 border border-slate-200'
                ]"
              >
                <Check v-if="currentStep > step.id" class="h-3.5 w-3.5" />
                <span v-else>{{ step.id }}</span>
              </div>
              <span 
                class="whitespace-nowrap text-xs md:text-sm font-bold tracking-tight"
                :class="[
                  currentStep === step.id ? 'text-emerald-800' : 
                  currentStep > step.id ? 'text-slate-700' : 'text-slate-500'
                ]"
              >
                {{ step.title }}
              </span>
            </div>
          </button>
          
          <!-- Connector Line -->
          <div v-if="index !== steps.length - 1" class="flex-1 h-px min-w-[20px] transition-colors duration-500" :class="currentStep > step.id ? 'bg-emerald-400' : 'bg-slate-200'"></div>
        </template>
      </div>
    </section>

    <!-- Error Alert -->
    <Transition name="fade">
      <div v-if="errorMessage" class="max-w-4xl mx-auto p-4 rounded-xl bg-red-50 border border-red-200 flex gap-3">
        <AlertCircle class="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
        <div class="text-sm text-red-800">
          <p class="font-semibold">Validasi gagal</p>
          <p>{{ errorMessage }}</p>
        </div>
      </div>
    </Transition>

    <!-- Main Form Area -->
    <div class="mx-auto max-w-4xl relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm transition-all duration-300">
      <CardContent class="p-6 md:p-10 min-h-[500px]">
        
        <!-- Step 1: Identitas Aset -->
        <div v-if="currentStep === 1" class="animate-in slide-in-from-right-8 fade-in duration-500 space-y-6">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Identitas Aset (Mauquf)</h2>
            <p class="text-sm font-medium text-slate-500 mt-2">Informasi induk aset yang diikrarkan. Atur master kategori-tipe-item dengan benar.</p>
          </div>

          <div class="grid gap-6 md:grid-cols-2">
            <div class="space-y-2 md:col-span-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Aset *</label>
              <Input 
                v-model="formData.asetName" 
                placeholder="Contoh: Tanah Kavling 500m2 di Depok"
                :class="{ 'border-red-300': getErrorMessage('asetName') }"
              />
              <p v-if="getErrorMessage('asetName')" class="text-xs text-red-600">{{ getErrorMessage('asetName') }}</p>
            </div>

            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Kategori Aset *</label>
              <div class="relative">
                <select 
                  v-model="formData.asetCategory" 
                  class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 disabled:opacity-50"
                  :disabled="asetCategories.length === 0"
                >
                  <option value="">-- Pilih Kategori --</option>
                  <option v-for="cat in asetCategories" :key="cat.id" :value="cat.id">{{ cat.name || cat.category_name }}</option>
                </select>
                <ChevronDown class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 h-4 w-4" />
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Jenis Aset *</label>
              <div class="relative">
                <select 
                  v-model="formData.asetType" 
                  class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 disabled:opacity-50"
                  :disabled="filteredAsetTypes.length === 0"
                >
                  <option value="">-- Pilih Jenis --</option>
                  <option v-for="typ in filteredAsetTypes" :key="typ.id" :value="typ.id">{{ typ.name || typ.type_name }}</option>
                </select>
                <ChevronDown class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 h-4 w-4" />
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Item Aset (Master) *</label>
              <div class="relative">
                <select 
                  v-model.number="formData.asetItem" 
                  class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 disabled:opacity-50"
                  :class="{ 'border-red-300': getErrorMessage('asetItem') }"
                  :disabled="filteredAsetItems.length === 0"
                >
                  <option :value="null">-- Pilih Item --</option>
                  <option v-for="itm in filteredAsetItems" :key="itm.id" :value="itm.id">{{ itm.name || itm.item_name }}</option>
                </select>
                <ChevronDown class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 h-4 w-4" />
              </div>
              <p v-if="getErrorMessage('asetItem')" class="text-xs text-red-600">{{ getErrorMessage('asetItem') }}</p>
            </div>

            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Jenis Pergerakan Aset</label>
              <div class="relative">
                <select 
                  v-model="formData.asetKind" 
                  class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                >
                  <option v-for="opt in assetKindOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
                <ChevronDown class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 h-4 w-4" />
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Lokasi / Kedudukan Aset</label>
              <Input 
                v-model="formData.location" 
                placeholder="Alamat atau lokasi aset"
                :class="{ 'border-red-300': getErrorMessage('location') }"
              />
              <p v-if="getErrorMessage('location')" class="text-xs text-red-600">{{ getErrorMessage('location') }}</p>
            </div>
          </div>
        </div>

        <!-- Step 2: Para Pihak Akad -->
        <div v-if="currentStep === 2" class="animate-in slide-in-from-right-8 fade-in duration-500 space-y-6">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Para Pihak Akad (Opsional)</h2>
            <p class="text-sm font-medium text-slate-500 mt-2">Tambahkan Wakif, Nazhir, dan Mauquf Alaih sekarang, atau tambahkan nanti di halaman detail aset. Bagian ini opsional untuk progres awal.</p>
          </div>

          <!-- Wakifs Section -->
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <Users class="h-5 w-5 text-emerald-600" />
              <h3 class="text-lg font-bold text-slate-900">Wakif (Pemberi Aset) *</h3>
            </div>
            <div class="bg-slate-50 rounded-xl p-6 space-y-4">
              <template v-for="(wakif, index) in formData.wakifs" :key="index">
                <div class="grid gap-4 md:grid-cols-2 pb-4 border-b border-slate-200" :class="{ 'pb-0 border-b-0': index === formData.wakifs.length - 1 }">
                  <div class="space-y-2">
                    <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Wakif {{ index + 1 }} *</label>
                    <Input v-model="wakif.name" placeholder="Contoh: H. Ahmad Fauzi" />
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs font-bold uppercase tracking-wider text-slate-500">NIK</label>
                    <Input v-model="wakif.nik" placeholder="3201xxxx..." />
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Telepon</label>
                    <Input v-model="wakif.phone" placeholder="0812xxxx..." />
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Alamat</label>
                    <Input v-model="wakif.address" placeholder="Jln. Kebangsaan..." />
                  </div>
                  <div class="space-y-2 md:col-span-2">
                    <div class="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        :checked="wakif.is_primary"
                        @change="setWakifPrimary(index)"
                        class="rounded border-slate-300 text-emerald-600 cursor-pointer"
                      />
                      <label class="text-sm font-medium text-slate-700 cursor-pointer">Tandai sebagai Wakif Utama</label>
                    </div>
                  </div>
                  <div v-if="formData.wakifs.length > 1" class="md:col-span-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      @click="removeWakif(index)"
                      class="text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <X class="h-4 w-4 mr-2" />
                      Hapus Wakif
                    </Button>
                  </div>
                </div>
              </template>
              <Button 
                variant="outline" 
                size="sm"
                @click="addWakif"
                class="gap-2 mt-4"
              >
                <Plus class="h-4 w-4" />
                Tambah Wakif Lain
              </Button>
            </div>
            <p v-if="getErrorMessage('wakifs')" class="text-xs text-red-600">{{ getErrorMessage('wakifs') }}</p>
          </div>

          <!-- Nazhirs Section -->
          <div class="space-y-4">
            <div class="flex items-center gap-3">
              <Briefcase class="h-5 w-5 text-emerald-600" />
              <h3 class="text-lg font-bold text-slate-900">Nazhir (Pengelola) *</h3>
            </div>
            <div class="bg-slate-50 rounded-xl p-6 space-y-4">
              <template v-for="(nazhir, index) in formData.nazhirs" :key="index">
                <div class="grid gap-4 md:grid-cols-2 pb-4 border-b border-slate-200" :class="{ 'pb-0 border-b-0': index === formData.nazhirs.length - 1 }">
                  <div class="space-y-2">
                    <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Nazhir {{ index + 1 }} *</label>
                    <Input v-model="nazhir.name" placeholder="Nama lembaga atau individu" />
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs font-bold uppercase tracking-wider text-slate-500">NIK / Nomor Identitas</label>
                    <Input v-model="nazhir.nik" placeholder="3201xxxx..." />
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Telepon</label>
                    <Input v-model="nazhir.phone" placeholder="0812xxxx..." />
                  </div>
                  <div class="space-y-2">
                    <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Alamat / Kantor</label>
                    <Input v-model="nazhir.address" placeholder="Jln. Kebangsaan..." />
                  </div>
                  <div class="space-y-2 md:col-span-2">
                    <div class="flex items-center gap-2">
                      <input 
                        type="checkbox" 
                        :checked="nazhir.is_primary"
                        @change="setNazhirPrimary(index)"
                        class="rounded border-slate-300 text-emerald-600 cursor-pointer"
                      />
                      <label class="text-sm font-medium text-slate-700 cursor-pointer">Tandai sebagai Nazhir Utama</label>
                    </div>
                  </div>
                  <div v-if="formData.nazhirs.length > 1" class="md:col-span-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      @click="removeNazhir(index)"
                      class="text-red-600 border-red-200 hover:bg-red-50"
                    >
                      <X class="h-4 w-4 mr-2" />
                      Hapus Nazhir
                    </Button>
                  </div>
                </div>
              </template>
              <Button 
                variant="outline" 
                size="sm"
                @click="addNazhir"
                class="gap-2 mt-4"
              >
                <Plus class="h-4 w-4" />
                Tambah Nazhir Lain
              </Button>
            </div>
            <p v-if="getErrorMessage('nazhirs')" class="text-xs text-red-600">{{ getErrorMessage('nazhirs') }}</p>
          </div>
        </div>

        <!-- Step 3: Detail Akad & Shigat -->
        <div v-if="currentStep === 3" class="animate-in slide-in-from-right-8 fade-in duration-500 space-y-6">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Detail Akad & Shigat</h2>
            <p class="text-sm font-medium text-slate-500 mt-2">Informasi dokumen ikrar/akad dan ringkasan niat wakif.</p>
          </div>

          <div class="space-y-4">
            <div class="flex items-center gap-3 mb-4">
              <FileText class="h-5 w-5 text-emerald-600" />
              <h3 class="text-lg font-bold text-slate-900">Dokumen Pengesahan</h3>
            </div>

            <div class="grid gap-6 md:grid-cols-2">
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nomor Akad / AIW *</label>
                <Input 
                  v-model="formData.shigat.deed_number" 
                  placeholder="Contoh: AIW/2023/X/001"
                  :class="{ 'border-red-300': getErrorMessage('deed_number') }"
                />
                <p v-if="getErrorMessage('deed_number')" class="text-xs text-red-600">{{ getErrorMessage('deed_number') }}</p>
              </div>
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Tanggal Diikrarkan *</label>
                <Input 
                  type="date" 
                  v-model="formData.shigat.pledged_at"
                  :class="{ 'border-red-300': getErrorMessage('pledged_at') }"
                />
                <p v-if="getErrorMessage('pledged_at')" class="text-xs text-red-600">{{ getErrorMessage('pledged_at') }}</p>
              </div>
              <div class="space-y-2 md:col-span-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Ringkasan Ikrar (Shigat) *</label>
                <textarea 
                  v-model="formData.shigat.summary" 
                  rows="4"
                  class="w-full flex rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                  placeholder="Tulis niat dan ringkasan ikrar wakif..."
                  :class="{ 'border-red-300': getErrorMessage('summary') }"
                ></textarea>
                <p v-if="getErrorMessage('summary')" class="text-xs text-red-600">{{ getErrorMessage('summary') }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 4: Dokumen Legal -->
        <div v-if="currentStep === 4" class="animate-in slide-in-from-right-8 fade-in duration-500 space-y-6">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Dokumen Legalitas</h2>
            <p class="text-sm font-medium text-slate-500 mt-2">Upload AIW, sertifikat tanah, BPKB, atau dokumen pendukung lainnya (opsional di tahap ini).</p>
          </div>

          <div class="flex items-center gap-3 mb-4">
            <Shield class="h-5 w-5 text-emerald-600" />
            <h3 class="text-lg font-bold text-slate-900">Dokumen Pendukung</h3>
          </div>

          <div class="bg-slate-50 rounded-xl p-6 space-y-4">
            <p class="text-sm text-slate-600">
              Anda dapat mengunggah dokumen legal seperti Akta Ikrar Wakaf (AIW), sertifikat tanah, BPKB, STNK, atau dokumen pendukung lainnya di tahap ini. Pengaturan detail dokumen dapat dilakukan di menu Manajemen Aset setelah akad disahkan.
            </p>
            <div class="p-4 border-2 border-dashed border-slate-300 rounded-lg text-center text-slate-500 text-sm">
              <p>Fitur upload dokumen akan tersedia di fase implementasi selanjutnya.</p>
            </div>
          </div>
        </div>

        <!-- Step 5: Detail Teknis Aset -->
        <div v-if="currentStep === 5" class="animate-in slide-in-from-right-8 fade-in duration-500 space-y-6">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Detail Teknis Aset</h2>
            <p class="text-sm font-medium text-slate-500 mt-2">Informasi spesifikasi dan kondisi aset saat ikrar dilakukan.</p>
          </div>

          <div class="grid gap-6 md:grid-cols-2">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Jumlah Unit</label>
              <Input 
                v-model.number="formData.assetDetail.unit_count" 
                type="number" 
                placeholder="Contoh: 1, 5, 100"
              />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Satuan Ukur</label>
              <Input 
                v-model="formData.assetDetail.unit_measure" 
                placeholder="Contoh: unit, m2, m3, kg"
              />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Tujuan Penggunaan</label>
              <Input 
                v-model="formData.assetDetail.usage_category" 
                placeholder="Contoh: Pembangunan Masjid, Beasiswa"
              />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Status Pengelolaan</label>
              <Input 
                v-model="formData.assetDetail.management_status" 
                placeholder="Contoh: Dikelola Langsun, Disewakan"
              />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Kondisi Aset</label>
              <div class="relative">
                <select 
                  v-model="formData.assetDetail.asset_condition_status" 
                  class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                >
                  <option v-for="opt in conditionStatusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
                <ChevronDown class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 h-4 w-4" />
              </div>
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Status Pemeliharaan</label>
              <div class="relative">
                <select 
                  v-model="formData.assetDetail.maintenance_status" 
                  class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                >
                  <option v-for="opt in maintenanceStatusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
                <ChevronDown class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400 h-4 w-4" />
              </div>
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nilai Taksiran Awal (Rp)</label>
              <Input 
                v-model.number="formData.assetDetail.appraised_value" 
                type="number" 
                placeholder="0"
              />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Kode Barcode</label>
              <Input 
                v-model="formData.assetDetail.barcode_code" 
                placeholder="Nomor barcode/QR code"
              />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Kode Inventaris Internal</label>
              <Input 
                v-model="formData.assetDetail.inventory_code" 
                placeholder="Kode internal organisasi"
              />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Status Kelengkapan</label>
              <div class="flex items-center gap-2">
                <input 
                  type="checkbox" 
                  v-model="formData.assetDetail.is_complete"
                  class="rounded border-slate-300 text-emerald-600 cursor-pointer"
                />
                <label class="text-sm font-medium text-slate-700 cursor-pointer">Aset dalam kondisi lengkap</label>
              </div>
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Status Hukum</label>
              <Input 
                v-model="formData.assetDetail.legal_status" 
                placeholder="Milik Sendiri, Sewa, Fidusia, dll"
              />
            </div>
          </div>
        </div>

        <!-- Step 6: Review & Summ -->
        <div v-if="currentStep === 6" class="animate-in slide-in-from-right-8 fade-in duration-500 space-y-6">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Review & Pengesahan Final</h2>
            <p class="text-sm font-medium text-slate-500 mt-2">Verifikasi semua data yang Anda masukkan. Pastikan semuanya benar sebelum menyahkan akad.</p>
          </div>

          <div class="space-y-6">
            <!-- Summary Cards -->
            <div class="grid gap-4 md:grid-cols-2">
              <!-- Asset Summary -->
              <div class="rounded-xl border border-slate-200 p-4 bg-slate-50">
                <h3 class="font-bold text-slate-900 mb-3">Identitas Aset</h3>
                <ul class="space-y-2 text-sm">
                  <li><span class="font-semibold text-slate-700">Nama:</span> {{ formData.asetName }}</li>
                  <li><span class="font-semibold text-slate-700">Jenis:</span> {{ formData.asetKind }}</li>
                  <li><span class="font-semibold text-slate-700">Lokasi:</span> {{ formData.location }}</li>
                  <li><span class="font-semibold text-slate-700">Asessment Value:</span> Rp {{ formData.assetDetail.appraised_value?.toLocaleString() || '-' }}</li>
                </ul>
              </div>

              <!-- Stakeholders Summary -->
              <div class="rounded-xl border border-slate-200 p-4 bg-slate-50">
                <h3 class="font-bold text-slate-900 mb-3">Para Pihak</h3>
                <ul class="space-y-2 text-sm">
                  <li><span class="font-semibold text-slate-700">Wakif:</span> {{ formData.wakifs.filter(w => w.name).length }} terdaftar</li>
                  <li><span class="font-semibold text-slate-700">Nazhir:</span> {{ formData.nazhirs.filter(n => n.name).length }} terdaftar</li>
                  <li><span class="font-semibold text-slate-700">Primary Wakif:</span> {{ formData.wakifs.find(w => w.is_primary)?.name || '-' }}</li>
                  <li><span class="font-semibold text-slate-700">Primary Nazhir:</span> {{ formData.nazhirs.find(n => n.is_primary)?.name || '-' }}</li>
                </ul>
              </div>

              <!-- Akad Summary -->
              <div class="rounded-xl border border-slate-200 p-4 bg-slate-50 md:col-span-2">
                <h3 class="font-bold text-slate-900 mb-3">Informasi Akad</h3>
                <ul class="space-y-2 text-sm">
                  <li><span class="font-semibold text-slate-700">Nomor AIW:</span> {{ formData.shigat.deed_number }}</li>
                  <li><span class="font-semibold text-slate-700">Tanggal Ikrar:</span> {{ new Date(formData.shigat.pledged_at).toLocaleDateString('id-ID') }}</li>
                  <li><span class="font-semibold text-slate-700">Ringkasan:</span> {{ formData.shigat.summary.substring(0, 100) }}...</li>
                </ul>
              </div>
            </div>

            <!-- Checklist -->
            <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
              <h3 class="font-bold text-emerald-900 mb-4 flex items-center gap-2">
                <CheckCircle class="h-5 w-5" />
                Checklist Akad Sempurna
              </h3>
              <ul class="space-y-2 text-sm">
                <li class="flex items-start gap-2">
                  <span :class="stepCompletion.step1 ? 'text-emerald-600' : 'text-slate-300'">✓</span>
                  <span :class="stepCompletion.step1 ? 'text-emerald-900' : 'text-slate-500'">Identitas aset lengkap</span>
                </li>
                <li class="flex items-start gap-2">
                  <span :class="stepCompletion.step2 ? 'text-emerald-600' : 'text-slate-300'">✓</span>
                  <span :class="stepCompletion.step2 ? 'text-emerald-900' : 'text-slate-500'">Para pihak (Wakif & Nazhir) terdaftar</span>
                </li>
                <li class="flex items-start gap-2">
                  <span :class="stepCompletion.step3 ? 'text-emerald-600' : 'text-slate-300'">✓</span>
                  <span :class="stepCompletion.step3 ? 'text-emerald-900' : 'text-slate-500'">Shigat dan ijab qabul terisi</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="text-emerald-600">✓</span>
                  <span class="text-emerald-900">Semua data tersimpan aman</span>
                </li>
              </ul>
            </div>

            <p class="text-xs text-slate-600 bg-slate-50 p-4 rounded-lg">
              ⓘ Setelah menyahkan akad ini, data aset akan tersimpan sebagai "Draft" dan dapat dikelola lebih lanjut di menu Manajemen Aset. Anda dapat menambahkan detail dokumen, sertifikat, dan monitoring di tahap berikutnya.
            </p>
          </div>
        </div>

      </CardContent>

      <!-- Footer Actions -->
      <div class="border-t border-slate-100 bg-slate-50/50 p-6 flex flex-col-reverse justify-between gap-4 md:flex-row md:items-center">
        <Button 
          v-if="currentStep > 1" 
          variant="outline" 
          class="gap-2 rounded-xl text-slate-600"
          @click="prevStep"
          :disabled="isSubmitting"
        >
          <ChevronLeft class="h-4 w-4" />
          Sebelumnya
        </Button>
        <div v-else class="hidden md:block"></div>

        <Button 
          v-if="currentStep < totalSteps" 
          class="gap-2 rounded-xl px-8"
          @click="nextStep"
          :disabled="!canProceedToNextStep || isSubmitting"
        >
          Selanjutnya
          <ChevronRight class="h-4 w-4" />
        </Button>

        <Button 
          v-if="currentStep === totalSteps" 
          class="gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-8 font-black uppercase tracking-widest text-[11px] h-12"
          @click="handleSubmit"
          :disabled="isSubmitting"
        >
          <FileText class="h-4 w-4" />
          {{ isSubmitting ? 'Menyimpan...' : 'Sahkan Akad (AIW)' }}
        </Button>
      </div>
    </div>
  </div>
</template>
