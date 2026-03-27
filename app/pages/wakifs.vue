<script setup lang="ts">
import {
  ArrowUpRight,
  HandCoins,
  Plus,
  Users,
  Wallet,
} from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Button from '~/components/ui/button/Button.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import { MANAGEMENT_ROLES } from '~/lib/rbac'

const wakifRows = [
  {
    name: 'H. Ahmad Fauzi',
    city: 'Depok',
    contribution: 'Rp 125.000.000',
    assets: 4,
    status: 'Aktif',
  },
  {
    name: 'Ny. Siti Rahmah',
    city: 'Bogor',
    contribution: 'Rp 76.500.000',
    assets: 2,
    status: 'Aktif',
  },
  {
    name: 'PT Harmoni Umat',
    city: 'Jakarta',
    contribution: 'Rp 310.000.000',
    assets: 7,
    status: 'Aktif',
  },
]

definePageMeta({
  allowedRoles: MANAGEMENT_ROLES
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Data Management</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Daftar Wakif</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Kelola daftar lengkap wakif, kontribusi, dan jejak aset wakaf dalam satu tampilan manajemen.
          </p>
          <RoleAccessNote :roles="MANAGEMENT_ROLES" />
        </div>
        <Button class="w-fit gap-2 rounded-xl px-5">
          <Plus class="h-4 w-4" />
          Tambah Wakif
        </Button>
      </div>
    </section>

    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Wakif</p>
            <div class="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Users class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ wakifRows.length }}</p>
          <p class="text-xs font-medium text-slate-500">Wakif aktif terdata</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Kontribusi Bulan Ini</p>
            <div class="rounded-lg bg-sky-50 p-2 text-sky-700"><Wallet class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">Rp 83,5 jt</p>
          <p class="text-xs font-medium text-slate-500">+18% dari bulan lalu</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Aset Terhubung</p>
            <div class="rounded-lg bg-amber-50 p-2 text-amber-700"><HandCoins class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">13 aset</p>
          <p class="text-xs font-medium text-slate-500">Terhubung ke data wakif</p>
        </CardContent>
      </Card>
    </section>

    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
      <CardHeader class="p-6 pb-2">
        <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Daftar Wakif Lengkap</h3>
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Data manajemen untuk management roles</p>
      </CardHeader>
      <CardContent class="space-y-3 p-6 pt-3">
        <div v-for="row in wakifRows" :key="row.name" class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40">
          <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p class="text-base font-bold text-slate-900">{{ row.name }}</p>
              <p class="text-sm font-medium text-slate-500">{{ row.city }} • {{ row.assets }} aset</p>
            </div>
            <div class="flex items-center gap-3">
              <p class="text-sm font-extrabold text-emerald-700">{{ row.contribution }}</p>
              <Badge variant="success">{{ row.status }}</Badge>
              <Button size="sm" variant="outline" class="gap-1.5">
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
