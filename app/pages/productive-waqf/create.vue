<script setup lang="ts">
import { ArrowLeft, Save } from 'lucide-vue-next'

definePageMeta({ layout: 'default' })

const productiveWaqf = useProductiveWaqf()

const form = reactive({
  name: '',
  business_type: '',
  status: 'planned',
  start_date: '',
  end_date: '',
  capital_value: null as number | null,
  description: '',
})

const statusOptions = [
  { value: 'planned', label: 'Planned' },
  { value: 'active', label: 'Active' },
  { value: 'paused', label: 'Paused' },
  { value: 'closed', label: 'Closed' },
]

const isSubmitting = ref(false)

const handleSubmit = async () => {
  if (!form.name.trim() || !form.business_type.trim()) return

  isSubmitting.value = true
  const success = await productiveWaqf.createBusiness({
    name: form.name,
    business_type: form.business_type,
    status: form.status,
    start_date: form.start_date || null,
    end_date: form.end_date || null,
    capital_value: form.capital_value,
    description: form.description || null,
  })

  if (success) {
    await navigateTo('/productive-waqf/list')
  }
  isSubmitting.value = false
}
</script>

<template>
  <div class="space-y-6 p-6 lg:p-8">
    <!-- Header -->
    <div class="rounded-3xl bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-6 lg:p-8">
      <NuxtLink to="/productive-waqf/list" class="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-600 transition hover:text-emerald-800">
        <ArrowLeft class="h-4 w-4" /> Kembali ke Daftar
      </NuxtLink>
      <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">Wakaf Produktif</p>
      <h1 class="mt-1 text-3xl font-black tracking-tight text-slate-900">Tambah Usaha Produktif</h1>
      <p class="mt-2 text-sm text-slate-500">Daftarkan unit usaha produktif baru berbasis aset wakaf.</p>
    </div>

    <!-- Error Banner -->
    <div v-if="productiveWaqf.errorMessage.value" class="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
      {{ productiveWaqf.errorMessage.value }}
    </div>

    <!-- Form -->
    <form class="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm" @submit.prevent="handleSubmit">
      <div class="grid gap-5 md:grid-cols-2">
        <div class="space-y-1.5 md:col-span-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama Usaha *</label>
          <input v-model="form.name" type="text" required placeholder="Contoh: Toko Wakaf Produktif ..."
            class="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Jenis Usaha *</label>
          <input v-model="form.business_type" type="text" required placeholder="Contoh: Pertanian, Perdagangan, Properti ..."
            class="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Status</label>
          <select v-model="form.status"
            class="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100">
            <option v-for="opt in statusOptions" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
          </select>
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Tanggal Mulai</label>
          <input v-model="form.start_date" type="date"
            class="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Tanggal Berakhir</label>
          <input v-model="form.end_date" type="date"
            class="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" />
        </div>

        <div class="space-y-1.5">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nilai Modal (IDR)</label>
          <input v-model.number="form.capital_value" type="number" min="0" placeholder="0"
            class="h-11 w-full rounded-xl border border-slate-200 px-4 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" />
        </div>

        <div class="space-y-1.5 md:col-span-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Deskripsi</label>
          <textarea v-model="form.description" rows="3" placeholder="Deskripsi usaha produktif (opsional) ..."
            class="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100" />
        </div>
      </div>

      <div class="mt-6 flex justify-end">
        <button type="submit" :disabled="isSubmitting"
          class="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-200 transition hover:bg-emerald-700 disabled:opacity-50">
          <Save class="h-4 w-4" />
          {{ isSubmitting ? 'Menyimpan...' : 'Simpan Usaha Produktif' }}
        </button>
      </div>
    </form>
  </div>
</template>
