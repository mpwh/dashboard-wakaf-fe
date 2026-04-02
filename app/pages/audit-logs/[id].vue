<script setup lang="ts">
import { ref } from 'vue'
import { ChevronLeft } from 'lucide-vue-next'
import { MANAGEMENT_ROLES } from '~/lib/rbac'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardContent from '~/components/ui/card/CardContent.vue'

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES,
})
useHead({ title: 'Detail Log Audit' })

const router = useRouter()
const route = useRoute()
const { getById, error, isLoading } = useAuditLogs()

const id = computed(() => Number(route.params.id))
const item = ref<any>(null)

onMounted(async () => {
  item.value = await getById(id.value)
})

const formatDate = (date: string) => new Date(date).toLocaleDateString('id-ID', { 
  year: 'numeric', month: 'long', day: 'numeric', 
  hour: '2-digit', minute: '2-digit' 
})
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-3xl mx-auto">
    <div class="flex items-center gap-4">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ChevronLeft class="h-5 w-5 text-slate-500" />
      </Button>
      <div>
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Detail Log Audit</h1>
        <p class="text-sm font-medium text-slate-500">Informasi aktivitas yang tercatat dalam sistem</p>
      </div>
    </div>

    <div v-if="error" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
      {{ error }}
    </div>

    <div v-if="isLoading" class="flex justify-center py-16">
      <div class="h-8 w-8 animate-spin rounded-full border-4 border-slate-300 border-t-slate-900" />
    </div>

    <template v-else-if="item">
      <Card class="rounded-3xl border-slate-200/70 shadow-sm">
        <CardContent class="p-6 space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">ID Log</p>
              <p class="text-lg font-semibold text-slate-900">#{{ item.id }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Waktu Pencatatan</p>
              <p class="text-lg font-semibold text-slate-900">{{ formatDate(item.logged_at || item.created_at) }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Usaha Produktif</p>
              <p class="text-lg font-semibold text-slate-900">{{ item.productive_business_name || `ID: ${item.productive_business}` }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Aktor / Pengguna</p>
              <p class="text-lg font-semibold text-slate-900">{{ item.actor_name || (item.actor ? `ID: ${item.actor}` : '-') }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Aksi</p>
              <p class="text-lg font-semibold text-slate-900 uppercase font-mono">{{ item.action }}</p>
            </div>
            <div class="space-y-2">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Tipe Objek</p>
              <p class="text-lg font-semibold text-slate-900">{{ item.object_type || '-' }}</p>
            </div>
          </div>

          <div class="pt-4 border-t border-slate-100 space-y-2">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Deskripsi</p>
            <p class="text-base text-slate-700 whitespace-pre-wrap">{{ item.description || 'Tidak ada deskripsi' }}</p>
          </div>

          <div class="pt-4 flex justify-end gap-3 border-t border-slate-100">
            <Button variant="outline" class="rounded-xl h-11 px-6" @click="router.back()">Kembali</Button>
          </div>
        </CardContent>
      </Card>
    </template>
  </div>
</template>
