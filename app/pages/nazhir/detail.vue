<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ChevronLeft, Pencil, UserCircle2, Building, MapPin, AlignLeft } from 'lucide-vue-next'
import { useRoute, useRouter } from 'vue-router'
import { MANAGEMENT_ROLES } from '~/lib/rbac'

import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Badge from '~/components/ui/badge/Badge.vue'

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES,
})

const route = useRoute()
const router = useRouter()
const { getNazhir, errorMessage, isLoading } = useNazhirs()

const nazhirId = route.query.id as string
const data = ref<any>(null)

const loadDetail = async () => {
    if (!nazhirId) return
    data.value = await getNazhir(Number(nazhirId))
}

onMounted(() => {
    loadDetail()
})
</script>

<template>
  <div class="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
    <div class="flex items-center gap-4 border-b border-slate-100 pb-4">
      <Button variant="ghost" size="icon" @click="router.back()">
        <ChevronLeft class="h-5 w-5 text-slate-500" />
      </Button>
      <div class="flex-1">
        <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Detail Nazhir</h1>
        <p class="text-sm font-medium text-slate-500">Informasi profil lengkap dari nazhir terkait pengelola aset wakaf.</p>
      </div>
      <div>
        <Button variant="outline" class="gap-2 rounded-xl h-10 px-5" :disabled="isLoading">
            <Pencil class="h-3.5 w-3.5" />
            Edit Profile
        </Button>
      </div>
    </div>

    <div v-if="isLoading" class="p-8 text-center text-slate-500 font-semibold">
        Memuat detail...
    </div>
    
    <div v-else-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
        {{ errorMessage }}
    </div>

    <div v-else-if="!data" class="p-8 text-center text-slate-500 font-semibold border rounded-3xl border-slate-200 border-dashed bg-slate-50">
        Data nazhir tidak ditemukan.
    </div>

    <div v-else class="grid gap-6 md:grid-cols-3">
        <Card class="rounded-3xl border-slate-200/70 shadow-sm md:col-span-1 border-emerald-100 bg-gradient-to-br from-emerald-50/50 to-white overflow-hidden h-fit">
            <div class="h-20 bg-emerald-100/50 border-b border-emerald-100/50"></div>
            <CardContent class="p-6 relative -mt-12 text-center">
                <div class="w-24 h-24 rounded-full border-4 border-white bg-slate-100 mx-auto shadow-sm flex items-center justify-center mb-4">
                    <Building v-if="data.nazhir_type === 'organization'" class="w-10 h-10 text-slate-400" />
                    <UserCircle2 v-else class="w-12 h-12 text-slate-400" />
                </div>
                <h2 class="text-xl font-extrabold text-slate-900">{{ data.name }}</h2>
                <Badge :variant="data.nazhir_type === 'individual' ? 'default' : 'secondary'" class="mt-2 capitalize">
                    {{ data.nazhir_type }}
                </Badge>
                
                <div class="mt-6 space-y-3 pt-6 border-t border-slate-100">
                     <div class="flex items-center gap-3 justify-center text-sm font-medium text-slate-600">
                         <MapPin class="h-4 w-4 text-emerald-600" />
                         <span>{{ data.location_code || 'Belum ada kode lokasi' }}</span>
                     </div>
                </div>
            </CardContent>
        </Card>

        <Card class="rounded-3xl border-slate-200/70 shadow-sm md:col-span-2">
            <CardHeader class="p-6 border-b border-slate-100 bg-slate-50/50">
                <h3 class="font-extrabold tracking-tight text-slate-900 flex items-center gap-2">
                    <AlignLeft class="h-4 w-4 text-emerald-600" /> Profil Detail
                </h3>
            </CardHeader>
            <CardContent class="p-6 space-y-6">
                <div class="grid gap-6 sm:grid-cols-2">
                    <div>
                        <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Keterangan / Deskripsi</p>
                        <p class="mt-2 text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{{ data.description || 'Tidak ada keterangan tambahan.' }}</p>
                    </div>
                </div>
                <!-- 
                  We could expand this later to show associated assets (Mauquf) managed by this Nazhir
                  by fetching from /api/waqf-assets/?manager=<id>
                -->
            </CardContent>
        </Card>
    </div>
  </div>
</template>
