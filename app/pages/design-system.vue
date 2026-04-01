<script setup lang="ts">
import {
  Paintbrush,
  Type,
  SquareMousePointer,
  PanelTop,
  Table2,
  Layers,
  PieChart,
  CircleDashed,
  PackageSearch,
} from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import Input from '~/components/ui/input/Input.vue'
import Table from '~/components/ui/table/Table.vue'
import TableHeader from '~/components/ui/table/TableHeader.vue'
import TableBody from '~/components/ui/table/TableBody.vue'
import TableRow from '~/components/ui/table/TableRow.vue'
import TableHead from '~/components/ui/table/TableHead.vue'
import TableCell from '~/components/ui/table/TableCell.vue'
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'

definePageMeta({
  allowedRoles: ADMIN_ONLY_ROLES,
})

const colorTokens = [
  { name: 'background', className: 'bg-background', textClass: 'text-foreground' },
  { name: 'foreground', className: 'bg-foreground', textClass: 'text-background' },
  { name: 'card', className: 'bg-card', textClass: 'text-card-foreground' },
  { name: 'primary', className: 'bg-primary', textClass: 'text-primary-foreground' },
  { name: 'secondary', className: 'bg-secondary', textClass: 'text-secondary-foreground' },
  { name: 'muted', className: 'bg-muted', textClass: 'text-muted-foreground' },
  { name: 'accent', className: 'bg-accent', textClass: 'text-accent-foreground' },
  { name: 'destructive', className: 'bg-destructive', textClass: 'text-destructive-foreground' },
]

const sampleRows = [
  { token: 'primary', usage: 'CTA, aksi utama', example: 'Simpan / Submit' },
  { token: 'secondary', usage: 'Aksi pendamping', example: 'Tag / Highlight' },
  { token: 'muted', usage: 'Surface netral', example: 'Filter bar, section bg' },
  { token: 'destructive', usage: 'Aksi berisiko', example: 'Hapus data' },
]

const pieExamples = [
  {
    name: 'Simple Donut',
    desc: 'Komposisi 2 segmen untuk overview cepat.',
    gradient: 'conic-gradient(#059669 0 68%, #e2e8f0 68% 100%)',
    holeClass: 'h-16 w-16',
    centerLabel: '68%'
  },
  {
    name: 'Tri Segment',
    desc: '3 kategori operasional utama.',
    gradient: 'conic-gradient(#059669 0 45%, #0ea5e9 45% 78%, #f59e0b 78% 100%)',
    holeClass: 'h-14 w-14',
    centerLabel: '3'
  },
  {
    name: 'Thick Ring',
    desc: 'Donut tebal untuk highlight satu KPI.',
    gradient: 'conic-gradient(#16a34a 0 74%, #e5e7eb 74% 100%)',
    holeClass: 'h-10 w-10',
    centerLabel: '74%'
  },
  {
    name: 'Thin Ring',
    desc: 'Donut tipis, cocok sebagai mini widget.',
    gradient: 'conic-gradient(#0ea5e9 0 56%, #e2e8f0 56% 100%)',
    holeClass: 'h-20 w-20',
    centerLabel: '56%'
  },
  {
    name: 'Quad Segment',
    desc: '4 segmen untuk distribusi kategori.',
    gradient: 'conic-gradient(#059669 0 30%, #0284c7 30% 55%, #f59e0b 55% 78%, #ef4444 78% 100%)',
    holeClass: 'h-14 w-14',
    centerLabel: '4'
  },
  {
    name: 'Alert Segment',
    desc: 'Menekankan porsi risiko secara visual.',
    gradient: 'conic-gradient(#16a34a 0 62%, #f59e0b 62% 82%, #ef4444 82% 100%)',
    holeClass: 'h-14 w-14',
    centerLabel: '!'
  },
  {
    name: 'Progress Pie',
    desc: 'Visual progress untuk target periodik.',
    gradient: 'conic-gradient(#22c55e 0 83%, #e5e7eb 83% 100%)',
    holeClass: 'h-12 w-12',
    centerLabel: '83%'
  },
  {
    name: 'Muted Variant',
    desc: 'Versi soft untuk secondary section.',
    gradient: 'conic-gradient(#10b981 0 35%, #bae6fd 35% 67%, #fef3c7 67% 100%)',
    holeClass: 'h-16 w-16',
    centerLabel: 'Soft'
  },
]

const chartPlugins = [
  {
    plugin: 'ApexCharts (vue3-apexcharts)',
    strengths: 'Pie/Donut sangat cepat setup, style modern, tooltip enak.',
    bestFor: 'Dashboard bisnis dan tim product yang butuh cepat jadi.',
    notes: 'Dokumentasi bagus, opsi donut/pie cukup kaya tanpa banyak custom code.'
  },
  {
    plugin: 'ECharts (vue-echarts)',
    strengths: 'Sangat fleksibel, support banyak jenis chart dan skala besar.',
    bestFor: 'Kebutuhan advanced dan chart kompleks multi-series.',
    notes: 'Powerful tapi konfigurasi lebih verbose dibanding ApexCharts.'
  },
  {
    plugin: 'Chart.js (vue-chartjs)',
    strengths: 'Ekosistem luas, stabil, banyak contoh komunitas.',
    bestFor: 'Use case standar line/bar/pie dengan kontrol scriptable.',
    notes: 'Untuk style premium biasanya perlu custom tambahan.'
  },
  {
    plugin: 'Highcharts (highcharts-vue)',
    strengths: 'Feature enterprise lengkap, accessibility kuat.',
    bestFor: 'Produk enterprise dengan kebutuhan chart detail.',
    notes: 'Perlu cek lisensi untuk penggunaan komersial tertentu.'
  },
]
</script>

<template>
  <div class="space-y-8 pb-12">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Internal</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Living Style Guide</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Referensi visual komponen, token, dan pattern UI Dashboard Wakaf untuk menjaga konsistensi tim.
          </p>
          <RoleAccessNote :roles="ADMIN_ONLY_ROLES" />
        </div>
      </div>
    </section>

    <section class="grid gap-6 xl:grid-cols-2">
      <Card class="rounded-3xl border-slate-200/70">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <Paintbrush class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Color Tokens</h3>
          </div>
        </CardHeader>
        <CardContent class="p-6 pt-3">
          <div class="grid gap-3 sm:grid-cols-2">
            <div
              v-for="token in colorTokens"
              :key="token.name"
              :class="['rounded-2xl border border-slate-200 p-4', token.className]"
            >
              <p :class="['text-xs font-black uppercase tracking-wider', token.textClass]">{{ token.name }}</p>
              <p :class="['mt-2 text-xs font-semibold opacity-80', token.textClass]">Tailwind semantic token</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card class="rounded-3xl border-slate-200/70">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <Type class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Typography</h3>
          </div>
        </CardHeader>
        <CardContent class="space-y-4 p-6 pt-3">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Display</p>
            <p class="text-4xl font-extrabold tracking-tight text-slate-900">Plus Jakarta Sans</p>
          </div>
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Heading</p>
            <p class="text-2xl font-bold tracking-tight text-slate-900">Section Heading</p>
          </div>
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Body</p>
            <p class="text-sm text-slate-600">Body text dipakai untuk deskripsi, helper text, dan penjelasan konten.</p>
          </div>
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Caption</p>
            <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Caption / metadata / status context</p>
          </div>
        </CardContent>
      </Card>
    </section>

    <section class="grid gap-6 xl:grid-cols-2">
      <Card class="rounded-3xl border-slate-200/70">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <SquareMousePointer class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Buttons</h3>
          </div>
        </CardHeader>
        <CardContent class="space-y-4 p-6 pt-3">
          <div class="flex flex-wrap gap-2">
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">Destructive</Button>
            <Button variant="link">Link</Button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <Button size="sm">Small</Button>
            <Button>Default</Button>
            <Button size="lg">Large</Button>
            <Button size="icon">+</Button>
          </div>
        </CardContent>
      </Card>

      <Card class="rounded-3xl border-slate-200/70">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <PanelTop class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Badge & Input</h3>
          </div>
        </CardHeader>
        <CardContent class="space-y-4 p-6 pt-3">
          <div class="flex flex-wrap gap-2">
            <Badge>Default</Badge>
            <Badge variant="secondary">Secondary</Badge>
            <Badge variant="outline">Outline</Badge>
            <Badge variant="success">Success</Badge>
            <Badge variant="warning">Warning</Badge>
            <Badge variant="destructive">Destructive</Badge>
          </div>

          <div class="grid gap-2">
            <Input model-value="Input default state" />
            <Input model-value="Disabled state" disabled />
          </div>
        </CardContent>
      </Card>
    </section>

    <section class="grid gap-6 xl:grid-cols-2">
      <Card class="rounded-3xl border-slate-200/70">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <Table2 class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Table Pattern</h3>
          </div>
        </CardHeader>
        <CardContent class="p-6 pt-3">
          <div class="rounded-2xl border border-slate-200">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Token</TableHead>
                  <TableHead>Usage</TableHead>
                  <TableHead>Example</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in sampleRows" :key="row.token">
                  <TableCell class="font-semibold">{{ row.token }}</TableCell>
                  <TableCell>{{ row.usage }}</TableCell>
                  <TableCell>{{ row.example }}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Card class="rounded-3xl border-slate-200/70">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <Layers class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Spacing & Radius</h3>
          </div>
        </CardHeader>
        <CardContent class="space-y-4 p-6 pt-3">
          <div class="space-y-2">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Spacing Samples</p>
            <div class="flex items-end gap-2">
              <div class="h-6 w-6 rounded bg-emerald-200" />
              <div class="h-8 w-8 rounded bg-emerald-300" />
              <div class="h-10 w-10 rounded bg-emerald-400" />
              <div class="h-12 w-12 rounded bg-emerald-500" />
            </div>
          </div>

          <div class="space-y-2">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Radius Samples</p>
            <div class="grid grid-cols-4 gap-3">
              <div class="rounded-md bg-slate-200 p-3 text-center text-[10px] font-bold uppercase text-slate-600">md</div>
              <div class="rounded-lg bg-slate-200 p-3 text-center text-[10px] font-bold uppercase text-slate-600">lg</div>
              <div class="rounded-2xl bg-slate-200 p-3 text-center text-[10px] font-bold uppercase text-slate-600">2xl</div>
              <div class="rounded-3xl bg-slate-200 p-3 text-center text-[10px] font-bold uppercase text-slate-600">3xl</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </section>

    <section class="grid gap-6">
      <Card class="rounded-3xl border-slate-200/70">
        <CardHeader class="p-6 pb-2">
          <div class="flex items-center gap-2">
            <PieChart class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Pie/Donut Chart Gallery</h3>
          </div>
          <p class="text-sm font-medium text-slate-500">Contoh visual eksplorasi sebelum memilih plugin chart final.</p>
        </CardHeader>
        <CardContent class="p-6 pt-3">
          <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div v-for="sample in pieExamples" :key="sample.name" class="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div class="flex items-center justify-center">
                <div
                  class="relative h-28 w-28 rounded-full"
                  :style="{ background: sample.gradient }"
                >
                  <div :class="['absolute inset-0 m-auto rounded-full bg-white', sample.holeClass]" />
                  <div class="absolute inset-0 flex items-center justify-center text-[11px] font-black uppercase tracking-wider text-slate-700">
                    {{ sample.centerLabel }}
                  </div>
                </div>
              </div>
              <p class="mt-3 text-sm font-extrabold text-slate-900">{{ sample.name }}</p>
              <p class="mt-1 text-xs font-medium text-slate-600">{{ sample.desc }}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div class="grid gap-6 xl:grid-cols-2">
        <Card class="rounded-3xl border-slate-200/70">
          <CardHeader class="p-6 pb-2">
            <div class="flex items-center gap-2">
              <PackageSearch class="h-4 w-4 text-emerald-700" />
              <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Plugin Comparison</h3>
            </div>
          </CardHeader>
          <CardContent class="space-y-3 p-6 pt-3">
            <div v-for="item in chartPlugins" :key="item.plugin" class="rounded-2xl border border-slate-200 p-4">
              <p class="text-sm font-extrabold text-slate-900">{{ item.plugin }}</p>
              <p class="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Strengths</p>
              <p class="text-sm font-medium text-slate-700">{{ item.strengths }}</p>
              <p class="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Best For</p>
              <p class="text-sm font-medium text-slate-700">{{ item.bestFor }}</p>
              <p class="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Notes</p>
              <p class="text-sm font-medium text-slate-700">{{ item.notes }}</p>
            </div>
          </CardContent>
        </Card>

        <Card class="rounded-3xl border-slate-200/70">
          <CardHeader class="p-6 pb-2">
            <div class="flex items-center gap-2">
              <CircleDashed class="h-4 w-4 text-emerald-700" />
              <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Recommendation Quick Pick</h3>
            </div>
          </CardHeader>
          <CardContent class="space-y-3 p-6 pt-3">
            <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
              <p class="text-xs font-black uppercase tracking-wider text-emerald-700">Paling cepat implement</p>
              <p class="mt-1 text-sm font-bold text-emerald-900">ApexCharts</p>
              <p class="text-sm font-medium text-emerald-800">Cocok untuk dashboard operasional dengan waktu implement singkat.</p>
            </div>
            <div class="rounded-xl border border-sky-200 bg-sky-50 p-3">
              <p class="text-xs font-black uppercase tracking-wider text-sky-700">Paling fleksibel</p>
              <p class="mt-1 text-sm font-bold text-sky-900">ECharts</p>
              <p class="text-sm font-medium text-sky-800">Cocok jika nanti butuh chart advanced dan interaksi kompleks.</p>
            </div>
            <div class="rounded-xl border border-amber-200 bg-amber-50 p-3">
              <p class="text-xs font-black uppercase tracking-wider text-amber-700">Paling familiar</p>
              <p class="mt-1 text-sm font-bold text-amber-900">Chart.js</p>
              <p class="text-sm font-medium text-amber-800">Bagus untuk tim yang ingin library populer dengan banyak contoh.</p>
            </div>
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <p class="text-xs font-black uppercase tracking-wider text-slate-600">Catatan</p>
              <p class="mt-1 text-sm font-medium text-slate-700">Mulai dari ApexCharts dulu, lalu evaluasi performa dan kebutuhan custom sebelum lock-in final plugin.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  </div>
</template>
