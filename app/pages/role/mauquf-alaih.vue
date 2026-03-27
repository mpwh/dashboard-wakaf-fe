<script setup lang="ts">
import { ArrowUpRight, Boxes, MapPin, Users2 } from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Button from '~/components/ui/button/Button.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import { useAssets } from '~/composables/useAssets'

const allowedRoles = ['super_admin', 'admin', 'nazhir', 'mauquf_alaih']

const { assets, stats, formatCurrency } = useAssets()

const locationCount = computed(() => new Set(assets.value.map(item => item.location)).size)

definePageMeta({
  allowedRoles,
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-2">
        <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Role Workspace</p>
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Menu Mauquf 'alaih</h1>
        <p class="max-w-2xl text-sm font-medium text-slate-600">
          Section ini menjadi pintu masuk terpusat untuk modul Daftar Mauquf dan Lokasi.
        </p>
        <RoleAccessNote :roles="allowedRoles" />
      </div>
    </section>

    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Mauquf</p>
          <p class="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{{ stats.totalAssets }}</p>
          <p class="text-xs font-medium text-slate-500">Unit terdata aktif</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Nilai Portofolio</p>
          <p class="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{{ formatCurrency(stats.totalValue) }}</p>
          <p class="text-xs font-medium text-slate-500">Estimasi total nilai</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Sebaran Lokasi</p>
          <p class="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">{{ locationCount }}</p>
          <p class="text-xs font-medium text-slate-500">Lokasi operasional</p>
        </CardContent>
      </Card>
    </section>

    <section class="grid gap-6 md:grid-cols-2">
      <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <Boxes class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Daftar Mauquf</h3>
          </div>
          <p class="text-sm font-medium text-slate-500">Kelola dan pantau seluruh aset wakaf.</p>
        </CardHeader>
        <CardContent class="space-y-3 p-6 pt-2">
          <div class="space-y-2">
            <div
              v-for="asset in assets.slice(0, 3)"
              :key="asset.id"
              class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2"
            >
              <p class="text-sm font-bold text-slate-900">{{ asset.name }}</p>
              <p class="text-xs font-medium text-slate-500">{{ asset.id }} • {{ asset.location }}</p>
            </div>
          </div>
          <NuxtLink to="/assets" class="inline-flex">
            <Button class="gap-2">
              Buka Daftar Mauquf
              <ArrowUpRight class="h-4 w-4" />
            </Button>
          </NuxtLink>
        </CardContent>
      </Card>

      <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <MapPin class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Lokasi</h3>
          </div>
          <p class="text-sm font-medium text-slate-500">Monitoring sebaran lokasi aset dan manfaat.</p>
        </CardHeader>
        <CardContent class="space-y-3 p-6 pt-2">
          <div class="grid gap-2">
            <div class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">Depok</div>
            <div class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">Situdaun</div>
            <div class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700">Lokasi Lainnya</div>
          </div>
          <div class="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
            <span class="text-sm font-semibold text-slate-700">Status data lokasi</span>
            <Badge variant="warning">Developing</Badge>
          </div>
          <NuxtLink to="/locations" class="inline-flex">
            <Button variant="outline" class="gap-2">
              Buka Modul Lokasi
              <ArrowUpRight class="h-4 w-4" />
            </Button>
          </NuxtLink>
        </CardContent>
      </Card>
    </section>

    <section class="rounded-2xl border border-dashed border-slate-300 bg-white p-4">
      <div class="flex items-center gap-2 text-sm font-medium text-slate-600">
        <Users2 class="h-4 w-4 text-slate-500" />
        Dua modul ini sekarang dipusatkan di Menu Mauquf 'alaih agar alur kerja lebih ringkas.
      </div>
    </section>
  </div>
</template>
