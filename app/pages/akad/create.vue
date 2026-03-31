<script setup lang="ts">
import { ref, computed } from 'vue'
import { 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  ChevronDown,
  Save,
  UserCircle,
  Briefcase,
  Boxes,
  HeartHandshake,
  FolderHeart,
  FileText
} from 'lucide-vue-next'
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'

import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Button from '~/components/ui/button/Button.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({
  allowedRoles: ADMIN_ONLY_ROLES
})

const currentStep = ref(1)
const steps = [
  { id: 1, title: 'Data Wakif', icon: UserCircle, description: 'Informasi pe-wakaf' },
  { id: 2, title: 'Data Mauquf', icon: Boxes, description: 'Ringkasan Aset' },
  { id: 3, title: 'Data Nazhir', icon: Briefcase, description: 'Pengelola aset' },
  { id: 4, title: "Mauquf 'Alaih", icon: HeartHandshake, description: 'Penerima manfaat' },
  { id: 5, title: 'Ikrar (AIW)', icon: FileText, description: 'Pengesahan shigat' }
]

const totalSteps = steps.length

const formData = ref({
  wakif: { 
    name: '', 
    nik: '', 
    phone: '', 
    address: '' 
  },
  nazhir: { 
    id: '' 
  },
  mauquf: { 
    name: '', 
    type: '', 
    value: '' 
  },
  mauqufalaih: { 
    id: '' 
  },
  shigat: {
    deedNumber: '',
    pledgedAt: '',
    notes: ''
  }
})

// Mocks
const nazhirOptions = [
  { id: '1', name: 'Lembaga Wakaf Bilistiwa Pusat' },
  { id: '2', name: 'Yayasan Harmoni Umat' },
  { id: '3', name: 'Nazhir Independen Bpk. Ahmad' }
]
const asetTypeOptions = [
  { id: 'uang', name: 'Uang Tunai / Transfer' },
  { id: 'tanah', name: 'Tanah / Properti' },
  { id: 'barang', name: 'Barang Bergerak' }
]
const programOptions = [
  { id: '1', name: 'Beasiswa Pendidikan Santri' },
  { id: '2', name: 'Pembangunan Sumur Bor Pelosok' },
  { id: '3', name: 'Renovasi Masjid Al-Ikhlas' }
]

const nextStep = () => { if (currentStep.value < totalSteps) currentStep.value++ }
const prevStep = () => { if (currentStep.value > 1) currentStep.value-- }
const submitData = () => {
  console.log('Menyimpan Data Akad:', formData.value)
  alert('Data Akad berhasil disimpan! (Mock)')
  // TODO: Integrasi dengan API Backend
}

const progressPercentage = computed(() => {
  return ((currentStep.value - 1) / (totalSteps - 1)) * 100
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
            <NuxtLink to="/akad">
              <Button variant="outline" size="icon" class="h-11 w-11 rounded-full border-slate-200 bg-white hover:bg-slate-50 transition-all text-slate-500 hover:text-emerald-700">
                <ChevronLeft class="h-5 w-5" />
              </Button>
            </NuxtLink>
            <div class="rounded-full bg-emerald-100 p-2.5 text-emerald-700 shadow-sm shadow-emerald-100">
              <FolderHeart class="h-6 w-6" />
            </div>
            <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Form Akta Ikrar Wakaf (AIW)</h1>
          </div>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Formulir legal untuk mengesahkan ikrar wakaf (Akad) dan melahirkan aset wakaf baru sebelum didelegasikan ke Manajemen Aset.
          </p>
          <RoleAccessNote :roles="ADMIN_ONLY_ROLES" />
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

    <!-- Main Form Area -->
    <div class="mx-auto max-w-4xl relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm transition-all duration-300">
      <CardContent class="p-6 md:p-10 min-h-[400px]">
        
        <!-- Step 1: Data Wakif -->
        <div v-if="currentStep === 1" class="animate-in slide-in-from-right-8 fade-in duration-500">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Data Wakif</h2>
            <p class="text-sm font-medium text-slate-500">Silakan isi informasi lengkap mengenai donatur atau pe-wakaf.</p>
          </div>
          <div class="grid gap-6 md:grid-cols-2">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Lengkap</label>
              <Input v-model="formData.wakif.name" placeholder="Contoh: H. Ahmad Fauzi" />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">NIK / Nomor Identitas</label>
              <Input v-model="formData.wakif.nik" placeholder="3201xxxx..." />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nomor Telepon</label>
              <Input v-model="formData.wakif.phone" placeholder="0812xxxx..." />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Alamat Lengkap</label>
              <Input v-model="formData.wakif.address" placeholder="Jln. Kebangsaan..." />
            </div>
          </div>
        </div>

        <!-- Step 2: Data Mauquf -->
        <div v-if="currentStep === 2" class="animate-in slide-in-from-right-8 fade-in duration-500">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Data Aset (Mauquf)</h2>
            <p class="text-sm font-medium text-slate-500">Tentukan rincian garis besar aset yang diikrarkan. Detail dokumen akan diisi di menu Manajemen Aset.</p>
          </div>
          <div class="grid gap-6 md:grid-cols-2">
            <div class="space-y-2 text-left md:col-span-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Kategori Benda Wakaf</label>
              <div class="relative">
                <select 
                  v-model="formData.mauquf.type" 
                  class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                >
                  <option value="" disabled>-- Pilih Kategori --</option>
                  <option v-for="opt in asetTypeOptions" :key="opt.id" :value="opt.id">{{ opt.name }}</option>
                </select>
                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400">
                  <ChevronDown class="h-4 w-4" />
                </div>
              </div>
            </div>
            <div class="space-y-2 md:col-span-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Deskripsi Singkat Mauquf</label>
              <Input v-model="formData.mauquf.name" placeholder="Contoh: Tanah kosong 500m2 di Depok" />
            </div>
            <div class="space-y-2 md:col-span-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nilai Taksiran Sementara (Rp)</label>
              <Input v-model="formData.mauquf.value" placeholder="Contoh: 500000000" type="number" />
            </div>
          </div>
        </div>

        <!-- Step 3: Data Nazhir -->
        <div v-if="currentStep === 3" class="animate-in slide-in-from-right-8 fade-in duration-500">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Pilih Nazhir</h2>
            <p class="text-sm font-medium text-slate-500">Pilih pihak pengelola yang sah secara hukum untuk diamanahkan aset ikrar ini.</p>
          </div>
          <div class="space-y-6">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Lembaga / Individu Nazhir</label>
              <div class="relative">
                <select 
                  v-model="formData.nazhir.id" 
                  class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                >
                  <option value="" disabled>-- Pilih Nazhir Terdaftar --</option>
                  <option v-for="opt in nazhirOptions" :key="opt.id" :value="opt.id">{{ opt.name }}</option>
                </select>
                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400">
                  <ChevronDown class="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 4: Data Mauquf 'alaih -->
        <div v-if="currentStep === 4" class="animate-in slide-in-from-right-8 fade-in duration-500">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Penerima Manfaat (Mauquf 'alaih)</h2>
            <p class="text-sm font-medium text-slate-500">Pilih program yayasan atau pihak yang akan dianugerahi manfaat dari wakaf ini.</p>
          </div>
          <div class="space-y-6">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Program / Target Manfaat</label>
              <div class="relative">
                <select 
                  v-model="formData.mauqufalaih.id" 
                  class="flex h-12 w-full appearance-none items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                >
                  <option value="" disabled>-- Pilih Program Tersedia --</option>
                  <option v-for="opt in programOptions" :key="opt.id" :value="opt.id">{{ opt.name }}</option>
                </select>
                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4 text-slate-400">
                  <ChevronDown class="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Step 5: Ikrar AIW / Shigat -->
        <div v-if="currentStep === 5" class="animate-in slide-in-from-right-8 fade-in duration-500">
          <div class="mb-8">
            <h2 class="text-2xl font-black text-slate-900">Pengesahan Ikrar (Shigat)</h2>
            <p class="text-sm font-medium text-slate-500">Masukkan detail dokumen hukum / Akta Ikrar Wakaf (AIW) sebagai bukti legal.</p>
          </div>
          <div class="grid gap-6 md:grid-cols-2">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nomor AIW / Akta</label>
              <Input v-model="formData.shigat.deedNumber" placeholder="Contoh: AIW/2023/X/001" />
            </div>
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Tanggal Diikrarkan</label>
              <Input type="date" v-model="formData.shigat.pledgedAt" />
            </div>
            <div class="space-y-2 md:col-span-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Catatan Shigat / Resume Ikrar</label>
              <textarea 
                v-model="formData.shigat.notes" 
                rows="4"
                class="w-full flex rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"
                placeholder="Tulis ringkasan niat dan pesan wakif di sini..."
              ></textarea>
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
          v-if="currentStep < totalSteps" 
          class="gap-2 rounded-xl px-8"
          @click="nextStep"
        >
          Selanjutnya
          <ChevronRight class="h-4 w-4" />
        </Button>

        <Button 
          v-if="currentStep === totalSteps" 
          class="gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-8 font-black uppercase tracking-widest text-[11px] h-12"
          @click="submitData"
        >
          <FileText class="h-4 w-4" />
          Sahkan Akta (AIW)
        </Button>
      </div>
    </div>
  </div>
</template>
