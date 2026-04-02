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
useHead({ title: 'Tambah Keputusan Alokasi Laba' })

const router = useRouter()
const { create, error, isLoading } = useProfitAllocations()
const { financialReports, loadFinancialReports, loadChoices } = useReferenceData()

const form = ref({
  financial_report_id: '',
  net_profit_amount: '',
  allocated_to_reserve: '',
  allocated_to_distribution: '',
  decision_reason: '',
  approved_by_id: null as number | null,
  approved_at: '',
})

const nowForDatetimeLocal = () => {
  const d = new Date()
  const pad = (v: number) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const selectedReport = computed(() => {
  return financialReports.value.find((item: any) => Number(item.id) === Number(form.value.financial_report_id))
})

const applyReportDefaults = () => {
  if (!selectedReport.value) return
  const net = Number(selectedReport.value.net_profit || 0)
  const distributable = Number(selectedReport.value.distributable_profit || 0)
  const reserve = Math.max(0, net - distributable)

  form.value.net_profit_amount = String(net)
  form.value.allocated_to_distribution = String(distributable)
  form.value.allocated_to_reserve = String(reserve)
}

watch(() => form.value.financial_report_id, () => {
  applyReportDefaults()
})

const validationError = computed(() => {
  if (!form.value.financial_report_id) return 'Laporan keuangan wajib dipilih.'
  if (!form.value.net_profit_amount) return 'Laba bersih wajib diisi.'

  const net = Number(form.value.net_profit_amount || 0)
  const reserve = Number(form.value.allocated_to_reserve || 0)
  const distribution = Number(form.value.allocated_to_distribution || 0)

  if (reserve + distribution > net) {
    return 'Alokasi cadangan + distribusi tidak boleh melebihi laba bersih.'
  }

  return null
})

const submitForm = async () => {
  if (validationError.value) return

  const payload = {
    ...form.value,
    approved_at: form.value.approved_at ? new Date(form.value.approved_at).toISOString() : null,
  }

  const success = await create(payload as any)
  if (success) {
    router.push('/profit-allocation-decisions/list')
  }
}

onMounted(async () => {
  form.value.approved_at = nowForDatetimeLocal()
  await Promise.all([loadFinancialReports(), loadChoices()])
})
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-3xl mx-auto">
    <div class="flex items-center gap-4">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ChevronLeft class="h-5 w-5 text-slate-500" />
      </Button>
      <div>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Tambah Keputusan Alokasi Laba</h1>
        <p class="text-sm font-medium text-slate-500">Tetapkan pemisahan laba ke cadangan dan distribusi</p>
      </div>
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Informasi Keputusan</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="error" class="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {{ error }}
        </div>
        <div v-if="validationError" class="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
          {{ validationError }}
        </div>

        <form @submit.prevent="submitForm" class="space-y-5">
          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Laporan Keuangan <span class="text-rose-500">*</span></label>
            <select v-model="form.financial_report_id" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
              <option value="" disabled>Pilih laporan keuangan</option>
              <option v-for="report in financialReports" :key="report.id" :value="report.id">
                #{{ report.id }} - {{ report.productive_business_name || `Usaha #${report.productive_business_id ?? report.productive_business}` }} ({{ report.period_start }} s/d {{ report.period_end }})
              </option>
            </select>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Laba Bersih (IDR) <span class="text-rose-500">*</span></label>
              <Input v-model="form.net_profit_amount" type="number" step="0.01" required placeholder="0" class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Alokasi Cadangan (IDR)</label>
              <Input v-model="form.allocated_to_reserve" type="number" step="0.01" placeholder="0" class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Alokasi Distribusi (IDR)</label>
              <Input v-model="form.allocated_to_distribution" type="number" step="0.01" placeholder="0" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Alasan Keputusan</label>
            <textarea v-model="form.decision_reason" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="Tuliskan pertimbangan keputusan alokasi..."></textarea>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Waktu Persetujuan</label>
            <Input v-model="form.approved_at" type="datetime-local" class="h-11 rounded-xl" />
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Batal</Button>
            <Button type="submit" class="rounded-xl h-11 px-6 gap-2" :disabled="isLoading || !!validationError">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Menyimpan...' : 'Simpan Keputusan' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
