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
useHead({ title: 'Tambah Distribusi Manfaat' })

const router = useRouter()
const { create, error, isLoading } = useBenefitDistributions()
const {
  distributionBatches,
  mauqufAlaih,
  productiveBusinesses,
  financialReports,
  loadDistributionBatches,
  loadMauqufAlaih,
  loadProductiveBusinesses,
  loadFinancialReports,
  choices,
  loadChoices,
} = useReferenceData()

const form = ref({
  distribution_batch: '',
  mauquf_alaih: '',
  productive_business: '',
  financial_report: '',
  source_type: 'business_result' as 'asset_direct' | 'business_result' | 'financial_report' | 'manual',
  status: 'draft' as 'draft' | 'approved' | 'distributed' | 'cancelled',
  distributed_on: '',
  amount: '',
  notes: '',
})

const submitForm = async () => {
  const success = await create(form.value as any)
  if (success) {
    router.push('/benefit-distributions/list')
  }
}

onMounted(async () => {
  await Promise.all([
    loadDistributionBatches(),
    loadMauqufAlaih(),
    loadProductiveBusinesses(),
    loadFinancialReports(),
    loadChoices(),
  ])
})
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-3xl mx-auto">
    <div class="flex items-center gap-4">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ChevronLeft class="h-5 w-5 text-slate-500" />
      </Button>
      <div>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Tambah Distribusi Manfaat</h1>
        <p class="text-sm font-medium text-slate-500">Isi formulir di bawah untuk membuat distribusi manfaat baru</p>
      </div>
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Informasi Distribusi</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="error" class="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {{ error }}
        </div>

        <form @submit.prevent="submitForm" class="space-y-5">
          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Batch Distribusi</label>
            <select v-model="form.distribution_batch" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option value="">Pilih batch (opsional)</option>
              <option v-for="batch in distributionBatches" :key="batch.id" :value="batch.id">
                #{{ batch.id }} - {{ batch.distributed_on }}
              </option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Penerima Manfaat</label>
            <select v-model="form.mauquf_alaih" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option value="">Pilih penerima manfaat (opsional)</option>
              <option v-for="item in mauqufAlaih" :key="item.id" :value="item.id">{{ item.name }}</option>
            </select>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Usaha Produktif</label>
              <select v-model="form.productive_business" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option value="">Pilih usaha produktif</option>
                <option v-for="business in productiveBusinesses" :key="business.id" :value="business.id">{{ business.name }}</option>
              </select>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Laporan Keuangan</label>
              <select v-model="form.financial_report" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option value="">Pilih laporan (opsional)</option>
                <option v-for="report in financialReports" :key="report.id" :value="report.id">
                  #{{ report.id }} - {{ report.period_start }} s/d {{ report.period_end }}
                </option>
              </select>
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Sumber Tipe <span class="text-rose-500">*</span></label>
            <select v-model="form.source_type" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option v-for="opt in choices?.benefit_distribution_source_type || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Status <span class="text-rose-500">*</span></label>
            <select v-model="form.status" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option v-for="opt in choices?.benefit_distribution_status || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
            </select>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Tanggal Distribusi <span class="text-rose-500">*</span></label>
              <Input v-model="form.distributed_on" type="date" required class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Jumlah (IDR) <span class="text-rose-500">*</span></label>
              <Input v-model="form.amount" type="number" required placeholder="0" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Catatan</label>
            <textarea v-model="form.notes" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="Catatan tambahan..."></textarea>
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Batal</Button>
            <Button type="submit" class="rounded-xl h-11 px-6 gap-2" :disabled="isLoading">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Menyimpan...' : 'Simpan Distribusi' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
