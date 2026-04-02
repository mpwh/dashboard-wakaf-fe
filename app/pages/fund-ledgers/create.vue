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
useHead({ title: 'Tambah Entri Buku Besar' })

const router = useRouter()
const { create, error, isLoading } = useFundLedgers()
const { productiveBusinesses, choices, loadProductiveBusinesses, loadChoices } = useReferenceData()

const form = ref({
  productive_business: '',
  fund_type: 'principal' as 'principal' | 'operational' | 'maintenance_reserve' | 'benefit_pool',
  entry_type: 'debit' as 'debit' | 'credit',
  amount: '',
  entry_date: '',
  reference_type: '',
  reference_id: '',
  notes: '',
})

const submitForm = async () => {
  const success = await create(form.value as any)
  if (success) {
    router.push('/fund-ledgers/list')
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
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Tambah Entri Buku Besar</h1>
        <p class="text-sm font-medium text-slate-500">Isi formulir di bawah untuk membuat entri dana baru</p>
      </div>
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Informasi Transaksi Dana</h3>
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
              <option v-for="business in productiveBusinesses" :key="business.id" :value="business.id">{{ business.name }}</option>
            </select>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Jenis Dana <span class="text-rose-500">*</span></label>
              <select v-model="form.fund_type" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option v-for="opt in choices?.productive_fund_type || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Tipe Entri <span class="text-rose-500">*</span></label>
              <select v-model="form.entry_type" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                <option v-for="opt in choices?.productive_fund_entry_type || []" :key="opt.value" :value="opt.value">{{ opt.label }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Tanggal Entri <span class="text-rose-500">*</span></label>
              <Input v-model="form.entry_date" type="date" required class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Jumlah (IDR) <span class="text-rose-500">*</span></label>
              <Input v-model="form.amount" type="number" required placeholder="0" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">Tipe Referensi</label>
              <Input v-model="form.reference_type" placeholder="Misal: Invoice, Transfer..." class="h-11 rounded-xl" />
            </div>
            <div class="space-y-1.5">
              <label class="text-sm font-bold text-slate-700">ID Referensi</label>
              <Input v-model="form.reference_id" type="number" placeholder="ID referensi (opsional)" class="h-11 rounded-xl" />
            </div>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Catatan</label>
            <textarea v-model="form.notes" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="Catatan tambahan..."></textarea>
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Batal</Button>
            <Button type="submit" class="rounded-xl h-11 px-6 gap-2" :disabled="isLoading">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Menyimpan...' : 'Simpan Entri' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
