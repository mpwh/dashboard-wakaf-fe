<script setup lang="ts">
import {
  ArrowUpRight,
  HandCoins,
  Plus,
  Files,
  FolderHeart,
  Landmark
} from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Button from '~/components/ui/button/Button.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'

const akadRows = [
  {
    kode: 'AIW-2023-010',
    wakif: 'H. Ahmad Fauzi',
    nazhir: 'Lembaga Wakaf Bilistiwa Pusat',
    aset: 'Tanah 500m2 (Draft)',
    program: 'Pembangunan Masjid',
    date: '12 Okt 2023',
    status: 'Selesai',
  },
  {
    kode: 'AIW-2023-011',
    wakif: 'PT Harmoni Umat',
    nazhir: 'Yayasan Harmoni Umat',
    aset: 'Uang Tunai Rp 100jt (Active)',
    program: 'Beasiswa Santri',
    date: '15 Okt 2023',
    status: 'Selesai',
  },
  {
    kode: 'AIW-2023-012',
    wakif: 'Ny. Siti Rahmah',
    nazhir: 'Lembaga Wakaf Bilistiwa Pusat',
    aset: 'Rumah Mewah (Draft)',
    program: 'Panti Asuhan',
    date: '18 Okt 2023',
    status: 'Proses',
  },
]

definePageMeta({
  allowedRoles: ADMIN_ONLY_ROLES
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Manajemen Utama</p>
          <div class="flex items-center gap-3">
            <div class="rounded-xl bg-emerald-100 p-2.5 text-emerald-700">
              <FolderHeart class="h-6 w-6" />
            </div>
            <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Akta Ikrar Wakaf (AIW)</h1>
          </div>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Fase Legalisasi: Kelola pencatatan Akta Ikrar Wakaf yang melahirkan aset baru dengan mengikat Wakif, Nazhir, dan tujuan manfaat.
          </p>
          <RoleAccessNote :roles="ADMIN_ONLY_ROLES" />
        </div>
        <NuxtLink to="/akad/create">
          <Button class="w-fit gap-2 rounded-xl px-5 bg-emerald-600 hover:bg-emerald-700 shadow-sm transition">
            <Plus class="h-4 w-4" />
            Tambah Akad Baru
          </Button>
        </NuxtLink>
      </div>
    </section>

    <!-- Stat Cards -->
    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Akta (AIW)</p>
            <div class="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Files class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">124</p>
          <p class="text-xs font-medium text-slate-500">Tercatat di sistem</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Akad Bulan Ini</p>
            <div class="rounded-lg bg-sky-50 p-2 text-sky-700"><FolderHeart class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">+12</p>
          <p class="text-xs font-medium text-slate-500">Permohonan baru</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Nilai Estimasi</p>
            <div class="rounded-lg bg-amber-50 p-2 text-amber-700"><Landmark class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">Rp 12.4 M</p>
          <p class="text-xs font-medium text-slate-500">Estimasi total nilai aset</p>
        </CardContent>
      </Card>
    </section>

    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
      <CardHeader class="p-6 pb-2">
        <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Riwayat Terbit AIW Terakhir</h3>
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Dokumen administrasi yang disahkan baru-baru ini</p>
      </CardHeader>
      <CardContent class="space-y-3 p-6 pt-3">
        <div v-for="row in akadRows" :key="row.kode" class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40">
          <div class="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div class="space-y-1 md:w-1/3">
              <div class="flex items-center gap-2">
                <p class="text-base font-bold text-slate-900">{{ row.kode }}</p>
                <Badge :variant="row.status === 'Selesai' ? 'success' : 'outline'" class="h-5">{{ row.status }}</Badge>
              </div>
              <p class="text-sm font-medium text-slate-500"><span class="font-semibold">{{ row.wakif }}</span> → {{ row.nazhir }}</p>
            </div>
            
            <div class="md:w-1/3">
              <p class="text-xs font-bold uppercase tracking-wider text-slate-400">Objek Wakaf</p>
              <p class="text-sm font-semibold text-slate-800">{{ row.aset }}</p>
              <p class="text-xs font-medium text-slate-500">Proyek: {{ row.program }}</p>
            </div>

            <div class="flex items-center gap-4 md:w-auto md:justify-end">
              <div class="text-right">
                <p class="text-xs font-medium text-slate-400">Tanggal</p>
                <p class="text-sm font-semibold text-slate-700">{{ row.date }}</p>
              </div>
              <Button size="sm" variant="outline" class="gap-1.5 rounded-lg border-slate-200 bg-white text-slate-600 hover:bg-slate-50">
                Detail
                <ArrowUpRight class="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
