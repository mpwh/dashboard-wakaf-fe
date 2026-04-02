<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ChevronLeft, Save, Trash2 } from 'lucide-vue-next'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES,
})
useHead({ title: 'Detail Keputusan Alokasi Laba' })

const router = useRouter()
const route = useRoute()
const { getById, update, remove, error, isLoading } = useProfitAllocations()

const id = computed(() => Number(route.params.id))
const isDeleting = ref(false)
const isEditing = ref(false)
const form = ref<any>({
  financial_report_id: '',
  financial_report_summary: null,
  net_profit_amount: '',
  allocated_to_reserve: '',
  allocated_to_distribution: '',
  decision_reason: '',
  approved_by_id: null,
  approved_at: '',
})

const formatCurrency = (val: any) => {
  if (val == null || val === '') return 'Rp 0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val))
}

const formatDate = (val: string | null) => {
  if (!val) return '-'
  return new Date(val).toLocaleString('id-ID', {
    year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
  })
}

const toDatetimeLocal = (val: string | null) => {
  if (!val) return ''
  const d = new Date(val)
  const pad = (v: number) => String(v).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

onMounted(async () => {
  const item = await getById(id.value)
  if (!item) return
  form.value = {
    ...item,
    approved_at: toDatetimeLocal(item.approved_at),
  }
})

const submitForm = async () => {
  const payload = {
    financial_report_id: form.value.financial_report_id,
    net_profit_amount: form.value.net_profit_amount,
    allocated_to_reserve: form.value.allocated_to_reserve,
    allocated_to_distribution: form.value.allocated_to_distribution,
    decision_reason: form.value.decision_reason,
    approved_by_id: form.value.approved_by_id,
    approved_at: form.value.approved_at ? new Date(form.value.approved_at).toISOString() : null,
  }

  const success = await update(id.value, payload)
  if (success) {
    isEditing.value = false
    const refreshed = await getById(id.value)
    if (refreshed) {
      form.value = { ...refreshed, approved_at: toDatetimeLocal(refreshed.approved_at) }
    }
  }
}

const deleteItem = async () => {
  if (!confirm('Apakah Anda yakin ingin menghapus keputusan ini?')) return
  isDeleting.value = true
  const success = await remove(id.value)
  isDeleting.value = false
  if (success) {
    router.push('/profit-allocation-decisions/list')
  }
}
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-3xl mx-auto">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="icon" @click="router.back()">
          <ChevronLeft class="h-5 w-5 text-slate-500" />
        </Button>
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Detail Keputusan Alokasi Laba</h1>
          <p class="text-sm font-medium text-slate-500">Kelola keputusan pemisahan laba usaha produktif</p>
        </div>
      </div>
      <Button v-if="!isEditing" variant="outline" class="text-rose-600 border-rose-200 hover:bg-rose-50" :disabled="isDeleting" @click="deleteItem">
        <Trash2 class="h-4 w-4 mr-2" />
        {{ isDeleting ? 'Menghapus...' : 'Hapus' }}
      </Button>
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardContent class="p-6">
        <div v-if="error" class="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {{ error }}
        </div>

        <form v-if="isEditing" @submit.prevent="submitForm" class="space-y-5">
          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">ID Laporan Keuangan</label>
            <Input v-model="form.financial_report_id" type="number" class="h-11 rounded-xl" />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Laba Bersih (IDR)</label>
              <Input v-model="form.net_profit_amount" type="number" step="0.01" class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Cadangan (IDR)</label>
              <Input v-model="form.allocated_to_reserve" type="number" step="0.01" class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Distribusi (IDR)</label>
              <Input v-model="form.allocated_to_distribution" type="number" step="0.01" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Alasan Keputusan</label>
            <textarea v-model="form.decision_reason" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"></textarea>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Waktu Persetujuan</label>
            <Input v-model="form.approved_at" type="datetime-local" class="h-11 rounded-xl" />
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="outline" class="rounded-xl h-11 px-6" @click="isEditing = false">Batal</Button>
            <Button type="submit" class="rounded-xl h-11 px-6 gap-2" :disabled="isLoading">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Menyimpan...' : 'Simpan Perubahan' }}
            </Button>
          </div>
        </form>

        <div v-else class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Laporan Keuangan</p>
              <p class="text-lg font-semibold text-slate-900">#{{ form.financial_report_id }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Usaha</p>
              <p class="text-lg font-semibold text-slate-900">{{ form.financial_report_summary?.productive_business_name || '-' }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Laba Bersih</p>
              <p class="text-lg font-semibold text-slate-900">{{ formatCurrency(form.net_profit_amount) }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Alokasi Cadangan</p>
              <p class="text-lg font-semibold text-slate-900">{{ formatCurrency(form.allocated_to_reserve) }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Alokasi Distribusi</p>
              <p class="text-lg font-semibold text-slate-900">{{ formatCurrency(form.allocated_to_distribution) }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Disetujui Pada</p>
              <p class="text-lg font-semibold text-slate-900">{{ formatDate(form.approved_at ? new Date(form.approved_at).toISOString() : null) }}</p>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 space-y-2">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Alasan Keputusan</p>
            <p class="text-base text-slate-700 whitespace-pre-wrap">{{ form.decision_reason || 'Tidak ada catatan alasan.' }}</p>
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Kembali</Button>
            <Button class="rounded-xl h-11 px-6 gap-2" @click="isEditing = true">
              <Save class="h-4 w-4" />
              Edit
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
