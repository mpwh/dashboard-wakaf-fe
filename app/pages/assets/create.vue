<script setup lang="ts">
import { 
  ChevronLeft, 
  ChevronRight, 
  Save, 
  Package, 
  Info, 
  Image as ImageIcon,
  Check,
  CheckCircle2,
  AlertCircle,
  Boxes
} from 'lucide-vue-next'
import { Button } from '~/components/ui/button'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'
import { MANAGEMENT_ROLES } from '~/lib/rbac'

const router = useRouter()

// --- Form State ---
const currentStep = ref(1)
const steps = [
  { id: 1, title: 'Kategori', description: 'Pilih jenis & lokasi mauquf', icon: Package },
  { id: 2, title: 'Detail', description: 'Informasi mauquf & wakif', icon: Info },
  { id: 3, title: 'Media', description: 'Upload foto pendukung', icon: ImageIcon },
]

const form = reactive({
  // Step 1: Code Generation parts
  location: '01',
  harta: '02',
  jenis: '01',
  nama: '01',
  semester: '01',
  tahun: '25',
  urut: '003', // Demo next sequence

  // Step 2: Details
  namaBarang: '',
  wakif: '',
  penerimaManfaat: '',
  kondisi: 'Masih Berfungsi',
  nilai: 0,
})

// --- Options Data ---
const options = {
  locations: [
    { value: '01', label: 'Sukmajaya Kota Depok' },
    { value: '02', label: 'Purwakarta' },
    { value: '03', label: 'Jakarta Timur' },
  ],
  harta: [
    { value: '02', label: 'Harta Bergerak' },
    { value: '03', label: 'Harta Tidak Bergerak' },
  ],
  jenis: [
    { value: '01', label: 'Kendaraan' },
    { value: '02', label: 'Sarana & Prasarana' },
  ],
  namaProduk: [
    { value: '01', label: 'Mobil' },
    { value: '02', label: 'Motor' },
    { value: '03', label: 'Peralatan Elektronik' },
  ],
  semester: [
    { value: '01', label: 'Jan - Jun' },
    { value: '02', label: 'Jul - Des' },
  ],
  kondisi: ['Masih Berfungsi', 'Jarang Dirawat', 'Rusak']
}

// --- Live Code Generation ---
const generatedCode = computed(() => {
  return `${form.location}.${form.harta}.${form.jenis}.${form.nama}.${form.urut}/${form.semester}/${form.tahun}`
})

// --- Step Navigation ---
const nextStep = () => {
  if (currentStep.value < 3) currentStep.value++
}
const prevStep = () => {
  if (currentStep.value > 1) currentStep.value--
}

const isSubmitting = ref(false)
const saveAsset = async () => {
  isSubmitting.value = true
  // Mock API call
  await new Promise(resolve => setTimeout(resolve, 1500))
  isSubmitting.value = false
  router.push('/assets')
}

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500 pb-20">
    <!-- Header Section -->
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Workspace</p>
          <div class="flex items-center gap-3">
            <NuxtLink to="/assets">
              <Button variant="outline" size="icon" class="h-11 w-11 rounded-full border-slate-200 bg-white hover:bg-slate-50 transition-all text-slate-500 hover:text-emerald-700">
                <ChevronLeft class="h-5 w-5" />
              </Button>
            </NuxtLink>
            <div class="rounded-full bg-emerald-100 p-2.5 text-emerald-700 shadow-sm shadow-emerald-100">
              <Boxes class="h-6 w-6" />
            </div>
            <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Form Manajemen Aset</h1>
          </div>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Formulir wizard untuk melengkapi data aset fisik dan dokumen manajemen dari aset wakaf yang telah diikrarkan.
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
          <div 
            class="flex items-center gap-2 transition-all duration-300"
            :class="[
              currentStep === step.id ? 'opacity-100' : 'opacity-70 grayscale-0',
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
          </div>
          
          <!-- Connector Line -->
          <div v-if="index !== steps.length - 1" class="flex-1 h-px min-w-[20px] transition-colors duration-500" :class="currentStep > step.id ? 'bg-emerald-400' : 'bg-slate-200'"></div>
        </template>
      </div>
    </section>

    <!-- Live Preview Code -->
    <Card class="rounded-[2.5rem] border-none bg-gradient-to-br from-primary to-emerald-800 shadow-2xl shadow-primary/20 overflow-hidden relative group">
      <div class="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10 mix-blend-overlay"></div>
      <CardContent class="p-10 relative z-10">
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div class="space-y-3">
            <div class="flex items-center gap-2">
               <span class="h-2 w-2 rounded-full bg-emerald-300 animate-pulse"></span>
               <span class="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-100/70">Live Inventory Identifier</span>
            </div>
            <div class="text-3xl md:text-5xl font-mono font-black tracking-tighter text-white drop-shadow-lg">
              {{ generatedCode }}
            </div>
          </div>
          <div class="bg-white/10 backdrop-blur-md border border-white/20 px-6 py-3 rounded-2xl text-white text-xs font-black uppercase tracking-widest">
            Generated Real-time
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Form Content -->
    <div class="mx-auto max-w-4xl relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm transition-all duration-300">
      <CardContent class="p-6 md:p-10 min-h-[400px]">
        <div :key="currentStep" class="grid gap-8">
          <!-- STEP 1: Categories -->
          <div v-if="currentStep === 1" class="animate-in slide-in-from-right-8 fade-in duration-500">
            <div class="mb-8">
              <h2 class="text-2xl font-black text-slate-900">Kategori</h2>
              <p class="text-sm font-medium text-slate-500">Pilih jenis & lokasi mauquf.</p>
            </div>
            <div class="grid gap-6 md:grid-cols-2">
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Lokasi Bilistiwa</label>
                <div class="relative">
                  <select v-model="form.location" class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400">
                    <option v-for="opt in options.locations" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                  </select>
                </div>
              </div>
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Macam Harta Wakaf</label>
                <div class="relative">
                  <select v-model="form.harta" class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400">
                    <option v-for="opt in options.harta" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                  </select>
                </div>
              </div>
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Jenis Mauquf</label>
                <div class="relative">
                  <select v-model="form.jenis" class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400">
                    <option v-for="opt in options.jenis" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                  </select>
                </div>
              </div>
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Mauquf</label>
                <div class="relative">
                  <select v-model="form.nama" class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400">
                    <option v-for="opt in options.namaProduk" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <!-- STEP 2: Details -->
          <div v-if="currentStep === 2" class="animate-in slide-in-from-right-8 fade-in duration-500">
            <div class="mb-8">
              <h2 class="text-2xl font-black text-slate-900">Detail</h2>
              <p class="text-sm font-medium text-slate-500">Informasi mauquf & wakif yang lebih mendetail.</p>
            </div>
            <div class="space-y-10">
              <div class="grid gap-6 md:grid-cols-3">
                <div class="space-y-2">
                  <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Semester</label>
                  <div class="relative">
                    <select v-model="form.semester" class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400">
                      <option v-for="opt in options.semester" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                    </select>
                  </div>
                </div>
                <div class="space-y-2">
                  <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Tahun (2 Digit)</label>
                  <Input v-model="form.tahun" placeholder="25" />
                </div>
                <div class="space-y-2">
                  <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nomor Urut</label>
                  <Input v-model="form.urut" readonly class="bg-slate-50 text-slate-500" />
                </div>
              </div>

              <div class="h-px bg-slate-100"></div>

              <div class="grid gap-6 md:grid-cols-2">
                 <div class="space-y-2">
                   <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Barang/Mauquf</label>
                   <Input v-model="form.namaBarang" placeholder="Deskripsi lengkap mauquf" />
                 </div>
                 <div class="space-y-2">
                   <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Wakif</label>
                   <Input v-model="form.wakif" placeholder="Pemberi wakaf" />
                 </div>
                 <div class="space-y-2">
                   <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Penerima Manfaat</label>
                   <Input v-model="form.penerimaManfaat" placeholder="Instansi / Lembaga" />
                 </div>
                 <div class="space-y-2">
                  <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Kondisi Mauquf</label>
                  <div class="relative">
                    <select v-model="form.kondisi" class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400">
                      <option v-for="opt in options.kondisi" :key="opt" :value="opt">{{ opt }}</option>
                    </select>
                  </div>
                </div>
                <div class="space-y-2 md:col-span-2">
                   <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Estimasi Nilai (IDR)</label>
                   <Input type="number" v-model="form.nilai" placeholder="0" class="h-12 text-lg font-bold" />
                 </div>
              </div>
            </div>
          </div>

          <!-- STEP 3: Media -->
          <div v-if="currentStep === 3" class="animate-in slide-in-from-right-8 fade-in duration-500">
            <div class="mb-8">
              <h2 class="text-2xl font-black text-slate-900">Upload Media</h2>
              <p class="text-sm font-medium text-slate-500">Pilih foto mauquf atau dokumentasi pendukung untuk verifikasi.</p>
            </div>
            <div class="space-y-8">
              <div class="group relative border-2 border-dashed border-slate-300 rounded-3xl p-16 text-center bg-slate-50 hover:bg-emerald-50 hover:border-emerald-300 transition-all duration-300 overflow-hidden">
                <div class="relative z-10">
                  <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm border border-slate-100 mb-6 group-hover:-translate-y-2 transition-transform duration-300">
                    <ImageIcon class="h-8 w-8 text-emerald-600" />
                  </div>
                  <h3 class="text-xl font-bold text-slate-800">Tarik & Lepas Gambar</h3>
                  <p class="text-slate-500 font-medium mt-1 mb-8 max-w-xs mx-auto text-sm">Atau klik untuk memilih file manual.</p>
                  <Button variant="outline" class="px-8 h-12 rounded-xl border border-slate-300 bg-white hover:bg-emerald-50 text-slate-700 font-bold transition-all hover:text-emerald-700">Browse Files</Button>
                </div>
              </div>
              
              <div class="bg-sky-50 border border-sky-100 rounded-2xl p-5 flex gap-4 text-sky-900 shadow-sm">
                 <div class="h-10 w-10 shrink-0 bg-sky-100 text-sky-700 rounded-xl flex items-center justify-center">
                   <Info class="h-5 w-5" />
                 </div>
                 <div class="space-y-1">
                   <p class="font-bold text-sm">Tips Fotografi</p>
                   <p class="text-xs font-medium opacity-90 leading-relaxed">Pastikan pencahayaan cukup dan foto memperlihatkan nomor seri atau ciri khas mauquf untuk validitas data.</p>
                 </div>
              </div>
            </div>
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
        >
          <ChevronLeft class="h-4 w-4" />
          Sebelumnya
        </Button>
        <div v-else class="hidden md:block"></div>

        <Button 
          v-if="currentStep < 3" 
          class="gap-2 rounded-xl px-8"
          @click="nextStep"
        >
          Selanjutnya
          <ChevronRight class="h-4 w-4" />
        </Button>

        <Button 
          v-if="currentStep === 3" 
          class="gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-8"
          @click="saveAsset"
        >
          <Save v-if="!isSubmitting" class="h-4 w-4 mr-1" />
          <div v-else class="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-1"></div>
          {{ isSubmitting ? 'Processing...' : 'Simpan Mauquf' }}
        </Button>
      </div>
    </div>
  </div>
</template>

