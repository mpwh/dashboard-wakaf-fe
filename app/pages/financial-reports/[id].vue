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
useHead({ title: 'Detail Laporan Keuangan' })

const router = useRouter()
const route = useRoute()
const { getById, update, remove, error, isLoading } = useFinancialReports()

const id = computed(() => Number(route.params.id))
const isDeleting = ref(false)
const isEditing = ref(false)
const form = ref<any>({
  productive_business: '',
  report_type: 'monthly',
  period_start: '',
  period_end: '',
  revenue: '',
  expense: '',
  maintenance_reserve_amount: '',
  net_profit: '',
  distributable_profit: '',
  notes: '',
})

const formatCurrency = (val: any) => {
  if (!val) return '—'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val))
}

onMounted(async () => {
  const item = await getById(id.value)
  if (item) {
    form.value = item
  }
})

const submitForm = async () => {
  const success = await update(id.value, form.value)
  if (success) {
    isEditing.value = false
  }
}

const deleteItem = async () => {
  if (confirm('Apakah Anda yakin ingin menghapus laporan ini?')) {
    isDeleting.value = true
    const success = await remove(id.value)
    isDeleting.value = false
    if (success) {
      router.push('/financial-reports/list')
    }
  }
}
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
    <div class="flex items-center justify-between">
      <div class="flex items-center gap-4">
        <Button variant="ghost" size="icon" @click="router.back()">
          <ChevronLeft class="h-5 w-5 text-slate-500" />
        </Button>
        <div>
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Detail Laporan Keuangan</h1>
          <p class="text-sm font-medium text-slate-500">Kelola informasi laporan keuangan</p>
        </div>
      </div>
      <Button v-if="!isEditing" variant="outline" class="text-rose-600 border-rose-200 hover:bg-rose-50" @click="deleteItem" :disabled="isDeleting">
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
          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">ID Usaha</label>
              <Input v-model="form.productive_business" disabled class="h-11 rounded-xl bg-slate-50" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Tipe Laporan</label>
              <select v-model="form.report_type" class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm">
                <option value="monthly">Bulanan</option>
                <option value="quarterly">Kuartal</option>
                <option value="annual">Tahunan</option>
                <option value="other">Lainnya</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Periode Mulai</label>
              <Input v-model="form.period_start" type="date" class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Periode Akhir</label>
              <Input v-model="form.period_end" type="date" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Pendapatan (IDR)</label>
              <Input v-model="form.revenue" type="number" class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Pengeluaran (IDR)</label>
              <Input v-model="form.expense" type="number" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Cadangan Pemeliharaan (IDR)</label>
              <Input v-model="form.maintenance_reserve_amount" type="number" class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Keuntungan Bersih (IDR)</label>
              <Input v-model="form.net_profit" type="number" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Keuntungan Distribusi (IDR)</label>
            <Input v-model="form.distributable_profit" type="number" class="h-11 rounded-xl" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Catatan</label>
            <textarea v-model="form.notes" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"></textarea>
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
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Usaha Produktif</p>
              <p class="text-lg font-semibold text-slate-900">{{ form.productive_business_name || `ID: ${form.productive_business}` }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Tipe Laporan</p>
              <p class="text-lg font-semibold text-slate-900 capitalize">{{ form.report_type }}</p>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Pendapatan</p>
              <p class="text-lg font-semibold text-slate-900">{{ formatCurrency(form.revenue) }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Pengeluaran</p>
              <p class="text-lg font-semibold text-slate-900">{{ formatCurrency(form.expense) }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Keuntungan Bersih</p>
              <p class="text-lg font-semibold text-slate-900">{{ formatCurrency(form.net_profit) }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Keuntungan Distribusi</p>
              <p class="text-lg font-semibold text-slate-900">{{ formatCurrency(form.distributable_profit) }}</p>
            </div>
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
