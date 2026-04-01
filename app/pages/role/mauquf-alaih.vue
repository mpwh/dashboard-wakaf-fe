<script setup lang="ts">
import { ArrowUpRight, CheckCircle2, HandHeart, UserPlus, Users2 } from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Button from '~/components/ui/button/Button.vue'
import Badge from '~/components/ui/badge/Badge.vue'

const allowedRoles = ['super_admin', 'admin', 'nazhir', 'mauquf_alaih']
const auth = useAuth()

const beneficiaries = [
  {
    id: 'MQL-001',
    name: 'Yayasan Harapan Umat',
    program: 'Beasiswa Santri',
    location: 'Situdaun',
    status: 'Aktif',
  },
  {
    id: 'MQL-002',
    name: 'Pesantren Al-Hikmah',
    program: 'Operasional Pendidikan',
    location: 'Depok',
    status: 'Aktif',
  },
  {
    id: 'MQL-003',
    name: 'Komunitas Bina Umat',
    program: 'Pemberdayaan UMKM',
    location: 'Bogor',
    status: 'Verifikasi',
  },
]

const activeBeneficiaries = computed(() => beneficiaries.filter(item => item.status === 'Aktif').length)
const uniquePrograms = computed(() => new Set(beneficiaries.map(item => item.program)).size)
const canCreateMauquf = computed(() => auth.canAccess(['super_admin', 'admin', 'nazhir']))

definePageMeta({
  allowedRoles,
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Role Workspace</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Menu Mauquf 'alaih</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Menu ini khusus untuk pengelolaan penerima manfaat (mauquf alaih), terpisah dari modul Mauquf/aset.
          </p>
          <RoleAccessNote :roles="allowedRoles" />
        </div>

        <NuxtLink v-if="canCreateMauquf" to="/mauquf-alaih/create" class="inline-flex">
          <Button class="w-fit gap-2 rounded-xl px-5">
            <UserPlus class="h-4 w-4" />
            Tambah Penerima
          </Button>
        </NuxtLink>
      </div>
    </section>

    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Penerima</p>
          <p class="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{{ beneficiaries.length }}</p>
          <p class="text-xs font-medium text-slate-500">Entitas penerima manfaat</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Penerima Aktif</p>
          <p class="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{{ activeBeneficiaries }}</p>
          <p class="text-xs font-medium text-slate-500">Siap menerima penyaluran</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Program Manfaat</p>
          <p class="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{{ uniquePrograms }}</p>
          <p class="text-xs font-medium text-slate-500">Jenis program berjalan</p>
        </CardContent>
      </Card>
    </section>

    <section>
      <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <HandHeart class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Daftar Penerima Manfaat</h3>
          </div>
          <p class="text-sm font-medium text-slate-500">Preview penerima yang terdaftar pada modul Mauquf 'alaih.</p>
        </CardHeader>
        <CardContent class="space-y-3 p-6 pt-2">
          <div
            v-for="item in beneficiaries"
            :key="item.id"
            class="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
          >
            <div class="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div>
                <p class="text-sm font-bold text-slate-900">{{ item.name }}</p>
                <p class="text-xs font-medium text-slate-500">{{ item.id }} • {{ item.program }} • {{ item.location }}</p>
              </div>
              <Badge :variant="item.status === 'Aktif' ? 'success' : 'warning'">{{ item.status }}</Badge>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-2">
            <NuxtLink v-if="canCreateMauquf" to="/mauquf-alaih/create" class="inline-flex">
              <Button class="gap-2">
                <UserPlus class="h-4 w-4" />
                Tambah Penerima
              </Button>
            </NuxtLink>
            <NuxtLink to="/assets" class="inline-flex">
              <Button variant="outline" class="gap-2">
                Buka Menu Mauquf
                <ArrowUpRight class="h-4 w-4" />
              </Button>
            </NuxtLink>
          </div>
        </CardContent>
      </Card>
    </section>

    <section class="rounded-2xl border border-dashed border-slate-300 bg-white p-4">
      <div class="flex items-center gap-2 text-sm font-medium text-slate-600">
        <CheckCircle2 class="h-4 w-4 text-slate-500" />
        Pemisahan menu aktif: Mauquf untuk aset, dan Mauquf 'alaih untuk penerima manfaat.
      </div>
    </section>
  </div>
</template>
