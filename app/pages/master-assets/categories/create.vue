<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft, Save } from 'lucide-vue-next'
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'

definePageMeta({
  allowedRoles: ADMIN_ONLY_ROLES,
})

useHead({ title: 'Tambah Asset Category' })

const router = useRouter()
const { createItem, isLoading, error } = useAssetCategories()

const form = ref({
  name: '',
  description: '',
})

const submitForm = async () => {
  const success = await createItem({
    name: form.value.name.trim(),
    description: form.value.description.trim() || null,
  })

  if (success) {
    router.push('/master-assets/categories/list')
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
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Tambah Asset Category</h1>
        <p class="text-sm font-medium text-slate-500">Buat kategori master aset level teratas.</p>
      </div>
    </div>

    <Card class="rounded-3xl border-slate-200/70 shadow-sm">
      <CardHeader class="border-b border-slate-100 p-6 bg-slate-50/50">
        <h3 class="font-bold text-slate-900">Form Asset Category</h3>
      </CardHeader>
      <CardContent class="p-6">
        <div v-if="error" class="mb-6 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
          {{ error }}
        </div>

        <form class="space-y-5" @submit.prevent="submitForm">
          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Nama Category <span class="text-rose-500">*</span></label>
            <Input v-model="form.name" required class="h-11 rounded-xl" placeholder="Contoh: Kendaraan" />
          </div>

          <div class="space-y-1.5">
            <label class="text-sm font-bold text-slate-700">Deskripsi</label>
            <textarea
              v-model="form.description"
              rows="4"
              class="flex w-full rounded-xl border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              placeholder="Penjelasan tambahan kategori aset"
            />
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button type="button" variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Batal</Button>
            <Button type="submit" class="rounded-xl h-11 px-8 gap-2" :disabled="isLoading">
              <Save class="h-4 w-4" />
              {{ isLoading ? 'Menyimpan...' : 'Simpan Category' }}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
