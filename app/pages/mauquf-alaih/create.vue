<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, Save } from 'lucide-vue-next'
import { useRouter } from 'vue-router'
import { MANAGEMENT_ROLES } from '~/lib/rbac'

import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES,
})

const router = useRouter()
const { createItem, errorMessage, isLoading } = useMauqufAlaih()

const form = ref({
  name: '',
  mauquf_alaih_type: 'individual' as 'individual' | 'group_institution',
  description: '',
})

const submitForm = async () => {
  const success = await createItem(form.value)
  if (success) {
    router.push('/mauquf-alaih/list')
  }
}
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-3xl mx-auto">
    <div class="flex items-center gap-4">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ChevronLeft class="h-5 w-5 text-slate-500" />
      </Button>
      <div>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Tambah Mauquf 'Alaih</h1>
        <p class="text-sm font-medium text-slate-500">Isi formulir pendaftaran hak penerima manfaat wakaf.</p>
      </div>
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Data Penerima Manfaat</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="errorMessage" class="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {{ errorMessage }}
        </div>

        <form @submit.prevent="submitForm" class="space-y-5">
          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Nama Penerima / Lembaga <span class="text-rose-500">*</span></label>
            <Input v-model="form.name" required placeholder="Siapa yang menerima manfaat wakaf..." class="h-11 rounded-xl" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Tipe Penerima <span class="text-rose-500">*</span></label>
            <select v-model="form.mauquf_alaih_type" required class="flex h-11 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
              <option value="individual">Individu / Perorangan</option>
              <option value="group_institution">Kelompok / Institusi (Group/Institution)</option>
            </select>
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Catatan/Profil Tanggungan</label>
            <textarea v-model="form.description" rows="4" class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" placeholder="Kondisi riil penerima, alasan prioritas, dll..." />
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Batal</Button>
            <Button type="submit" class="rounded-xl h-11 px-8 gap-2 bg-rose-600 hover:bg-rose-700 text-white" :disabled="isLoading">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Menyimpan...' : 'Simpan Data' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
