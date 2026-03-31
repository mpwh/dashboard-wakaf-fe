<script setup lang="ts">
import { ref } from 'vue'
import {
  ChevronLeft,
  Save,
  LineChart,
  Briefcase,
  Landmark,
  Boxes
} from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { Button } from '~/components/ui/button'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Input from '~/components/ui/input/Input.vue'
import { MANAGEMENT_ROLES } from '~/lib/rbac'

const router = useRouter()
const isSubmitting = ref(false)

const form = ref({
  name: '',
  businessType: '',
  status: 'planned',
  startDate: '',
  description: '',
  
  // Capital Source
  capitalType: 'cash',
  capitalAmount: null,
  
  // Link to Asset
  linkedAssetId: ''
})

const businessStatusOptions = [
  { value: 'planned', label: 'Direncanakan (Planned)' },
  { value: 'active', label: 'Aktif Berjalan (Active)' },
  { value: 'paused', label: 'Dihentikan Sementara (Paused)' },
]

const capitalSourceOptions = [
  { value: 'cash', label: 'Uang Tunai (Cash)' },
  { value: 'land', label: 'Lahan / Tanah (Land)' },
  { value: 'equipment', label: 'Peralatan (Equipment)' },
  { value: 'other', label: 'Lainnya (Other)' }
]

const assetOptions = [
  { value: 'AST-001', label: 'AST-001 - Lahan Kosong 1000m2 Parung' },
  { value: 'AST-002', label: 'AST-002 - Ruko 2 Lantai Margonda' },
  { value: 'AST-003', label: 'AST-003 - Dana Wakaf Tunai Batch 1' }
]

const submitData = async () => {
  isSubmitting.value = true
  // Mock API Save
  await new Promise(resolve => setTimeout(resolve, 1500))
  alert('Data Bisnis Produktif berhasil disimpan!')
  isSubmitting.value = false
  router.push('/productive-waqf')
}

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500 pb-20">
    <!-- Header -->
    <div class="flex items-center gap-6">
      <Button variant="ghost" size="icon" @click="router.back()" class="h-12 w-12 rounded-2xl bg-card border shadow-sm hover:text-emerald-700 hover:bg-emerald-50 transition-all">
        <ChevronLeft class="h-6 w-6" />
      </Button>
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <div class="rounded-lg bg-emerald-100 p-1.5 text-emerald-700">
            <LineChart class="h-4 w-4" />
          </div>
          <p class="text-[10px] font-black uppercase tracking-widest text-emerald-700">Wakaf Produktif</p>
        </div>
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Buat Entitas Bisnis Baru</h1>
        <p class="text-sm font-medium text-slate-500">Daftarkan profil usaha pengelola aset wakaf untuk memulai pencatatan finansial.</p>
        <RoleAccessNote :roles="MANAGEMENT_ROLES" />
      </div>
    </div>

    <div class="grid lg:grid-cols-3 gap-8 items-start">
      <!-- Main Form Area -->
      <div class="lg:col-span-2 space-y-8">
        <!-- Section 1: Business Profile -->
        <div class="rounded-3xl border border-slate-200/70 bg-white shadow-sm overflow-hidden">
          <div class="border-b border-slate-100 bg-slate-50/50 px-6 py-4 flex items-center gap-3">
             <div class="rounded-lg bg-slate-200 p-2 text-slate-600"><Briefcase class="h-4 w-4" /></div>
             <h3 class="text-lg font-extrabold text-slate-800">Profil Bisnis Utama</h3>
          </div>
          <div class="p-6 md:p-8 space-y-6">
            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Bisnis / Usaha</label>
              <Input v-model="form.name" placeholder="Contoh: Klinik Kesehatan Ummat" class="h-12 rounded-xl" />
            </div>

            <div class="grid md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Kategori Bisnis</label>
                <Input v-model="form.businessType" placeholder="Contoh: Layanan Medis" class="h-12 rounded-xl" />
              </div>
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Status Awal</label>
                <select v-model="form.status" class="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 appearance-none">
                  <option v-for="opt in businessStatusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Tanggal Mulai (Opsional)</label>
                <Input type="date" v-model="form.startDate" class="h-12 rounded-xl" />
              </div>
            </div>

            <div class="space-y-2">
              <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Deskripsi Singkat</label>
              <textarea v-model="form.description" rows="3" placeholder="Jelaskan tujuan dan operasional bisnis ini..." class="w-full rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400"></textarea>
            </div>
          </div>
        </div>

        <!-- Section 2: Capital Source & Links -->
        <div class="rounded-3xl border border-slate-200/70 bg-white shadow-sm overflow-hidden">
          <div class="border-b border-slate-100 bg-slate-50/50 px-6 py-4 flex items-center gap-3">
             <div class="rounded-lg bg-sky-100 p-2 text-sky-700"><Landmark class="h-4 w-4" /></div>
             <h3 class="text-lg font-extrabold text-slate-800">Sumber Modal & Aset</h3>
          </div>
          <div class="p-6 md:p-8 space-y-8">
            <div class="grid md:grid-cols-2 gap-6">
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Bentuk Modal Awal</label>
                <select v-model="form.capitalType" class="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 appearance-none">
                  <option v-for="opt in capitalSourceOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
                </select>
              </div>
              <div class="space-y-2">
                <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Estimasi / Nilai Modal (IDR)</label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-black text-slate-400">Rp</span>
                  <Input type="number" v-model="form.capitalAmount" placeholder="0" class="h-12 rounded-xl pl-12 font-bold text-lg" />
                </div>
              </div>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 space-y-4">
              <div class="flex items-center gap-3">
                <div class="rounded-lg bg-emerald-100 p-2 text-emerald-700"><Boxes class="h-4 w-4" /></div>
                <div>
                  <p class="text-sm font-bold text-slate-800">Tautkan ke Aset Wakaf Master</p>
                  <p class="text-xs text-slate-500">Pilih aset utama yang diserahkan untuk bisnis ini</p>
                </div>
              </div>
              <select v-model="form.linkedAssetId" class="w-full h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-400 focus:ring-1 focus:ring-emerald-400 appearance-none">
                 <option value="" disabled>-- Cari dan Pilih Aset Mauquf --</option>
                 <option v-for="opt in assetOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
            </div>
          </div>
        </div>

      </div>

      <!-- Action Panel Side -->
      <div class="lg:sticky lg:top-8 space-y-4">
        <div class="rounded-3xl border border-emerald-100 bg-gradient-to-b from-emerald-50 to-white p-6 shadow-sm">
           <h3 class="text-lg font-extrabold text-slate-900 mb-2">Simpan Profil Bisnis</h3>
           <p class="text-xs font-medium text-slate-600 mb-6">Mendaftarkan bisnis baru akan membuat Buku Jurnal Otomatis untuk Laporan Keuangan.</p>
           
           <Button @click="submitData" :disabled="isSubmitting" class="w-full h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black shadow-xl shadow-emerald-200/50 transition-all uppercase tracking-widest text-[11px]">
             <Save v-if="!isSubmitting" class="h-4 w-4 mr-2" />
             <div v-else class="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
             {{ isSubmitting ? 'Memproses...' : 'Simpan Entitas Usaha' }}
           </Button>
        </div>

        <div class="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500">
          <p class="text-[10px] font-bold uppercase tracking-wider mb-2">Selanjutnya</p>
          <p class="text-xs">Setelah entitas bisnis dibuat, Anda dapat mengeksekusi Distribution Batch dan menginput Laporan Keuangan.</p>
        </div>
      </div>
    </div>
  </div>
</template>
