<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ChevronLeft, Save } from 'lucide-vue-next'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES,
})
useHead({ title: 'Tambah Laporan Keuangan' })

const router = useRouter()
const { create, error, isLoading } = useFinancialReports()
const { productiveBusinesses, loadProductiveBusinesses, choices, loadChoices } = useReferenceData()

const form = ref({
  productive_business: '',
  report_type: 'monthly' as 'monthly' | 'quarterly' | 'annual' | 'other',
  period_start: '',
  period_end: '',
  revenue: '',
  expense: '',
  maintenance_reserve_amount: '',
  net_profit: '',
  distributable_profit: '',
  notes: '',
})

const submitForm = async () => {
  const success = await create(form.value as any)
  if (success) {
    router.push('/financial-reports/list')
  }
}

onMounted(async () => {
  await Promise.all([loadProductiveBusinesses(), loadChoices()])
})
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-3xl mx-auto">
    <div class="flex items-center gap-4">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ChevronLeft class="h-5 w-5 text-slate-500" />
      </Button>
      <div>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Tambah Laporan Keuangan</h1>
        <p class="text-sm font-medium text-slate-500">Isi formulir di bawah untuk membuat laporan keuangan baru</p>
      </div>
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Informasi Laporan</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="error" class="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {{ error }}
        </div>

        <form @submit.prevent="submitForm" class="space-y-5">
          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Usaha Produktif <span class="text-rose-500">*</span></label>
            <select v-model="form.productive_business" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option value="" disabled>Pilih usaha produktif</option>
              <option v-for="business in productiveBusinesses" :key="business.id" :value="business.id">
                {{ business.name }}
              </option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Tipe Laporan <span class="text-rose-500">*</span></label>
            <select v-model="form.report_type" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option v-for="opt in choices?.financial_report_type || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Periode Mulai <span class="text-rose-500">*</span></label>
              <Input v-model="form.period_start" type="date" required class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Periode Akhir <span class="text-rose-500">*</span></label>
              <Input v-model="form.period_end" type="date" required class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Pendapatan (IDR) <span class="text-rose-500">*</span></label>
              <Input v-model="form.revenue" type="number" required placeholder="0" class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Pengeluaran (IDR) <span class="text-rose-500">*</span></label>
              <Input v-model="form.expense" type="number" required placeholder="0" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Cadangan Pemeliharaan (IDR)</label>
              <Input v-model="form.maintenance_reserve_amount" type="number" placeholder="0" class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Keuntungan Bersih (IDR) <span class="text-rose-500">*</span></label>
              <Input v-model="form.net_profit" type="number" required placeholder="0" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Keuntungan Distribusi (IDR) <span class="text-rose-500">*</span></label>
            <Input v-model="form.distributable_profit" type="number" required placeholder="0" class="h-11 rounded-xl" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Catatan</label>
            <textarea v-model="form.notes" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="Catatan tambahan..."></textarea>
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Batal</Button>
            <Button type="submit" class="rounded-xl h-11 px-6 gap-2" :disabled="isLoading">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Menyimpan...' : 'Simpan Laporan' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
