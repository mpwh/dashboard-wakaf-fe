<script setup lang="ts">
import { ArrowLeft, CheckCircle2, Save, UserPlus } from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import Input from '~/components/ui/input/Input.vue'

const allowedRoles = ['super_admin', 'admin', 'nazhir']

const form = reactive({
  namaPenerima: '',
  jenisPenerima: 'Lembaga',
  programManfaat: '',
  lokasiManfaat: '',
  kontak: '',
  penanggungJawab: '',
  status: 'Aktif',
  catatan: '',
})

const isSubmitting = ref(false)
const isSaved = ref(false)

const submit = async () => {
  isSubmitting.value = true
  isSaved.value = false

  await new Promise(resolve => setTimeout(resolve, 500))

  isSubmitting.value = false
  isSaved.value = true
}

definePageMeta({
  allowedRoles,
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <div class="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Mauquf Alaih</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Tambah Penerima Baru</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Form ini dipakai untuk mendaftarkan penerima manfaat baru agar penyaluran wakaf lebih terstruktur.
          </p>
          <RoleAccessNote :roles="allowedRoles" />
        </div>

        <NuxtLink to="/role/mauquf-alaih" class="inline-flex">
          <Button variant="outline" class="gap-2 rounded-xl px-5">
            <ArrowLeft class="h-4 w-4" />
            Kembali
          </Button>
        </NuxtLink>
      </div>
    </section>

    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
      <CardHeader class="p-6 pb-2">
        <div class="flex items-center gap-2">
          <UserPlus class="h-4 w-4 text-emerald-700" />
          <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Form Penerima Manfaat</h3>
        </div>
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Lengkapi data inti penerima</p>
      </CardHeader>

      <CardContent class="p-6 pt-4">
        <form class="grid gap-4 md:grid-cols-2" @submit.prevent="submit">
          <div class="space-y-2 md:col-span-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Nama Penerima</label>
            <Input v-model="form.namaPenerima" placeholder="Contoh: Yayasan Harapan Umat" class="h-11 rounded-xl" required />
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Jenis Penerima</label>
            <select
              v-model="form.jenisPenerima"
              class="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            >
              <option>Individu</option>
              <option>Lembaga</option>
              <option>Komunitas</option>
              <option>Pesantren</option>
            </select>
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Status</label>
            <select
              v-model="form.status"
              class="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            >
              <option>Aktif</option>
              <option>Menunggu Verifikasi</option>
              <option>Nonaktif</option>
            </select>
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Program Manfaat</label>
            <Input v-model="form.programManfaat" placeholder="Contoh: Beasiswa Santri" class="h-11 rounded-xl" required />
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Lokasi Manfaat</label>
            <Input v-model="form.lokasiManfaat" placeholder="Contoh: Situdaun" class="h-11 rounded-xl" required />
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Kontak</label>
            <Input v-model="form.kontak" placeholder="No. HP / email" class="h-11 rounded-xl" />
          </div>

          <div class="space-y-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Penanggung Jawab</label>
            <Input v-model="form.penanggungJawab" placeholder="Nama PIC" class="h-11 rounded-xl" />
          </div>

          <div class="space-y-2 md:col-span-2">
            <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Catatan Tambahan</label>
            <textarea
              v-model="form.catatan"
              rows="4"
              class="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              placeholder="Catatan verifikasi, kebutuhan khusus, atau keterangan manfaat"
            />
          </div>

          <div class="md:col-span-2 flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit" class="gap-2 rounded-xl px-5" :disabled="isSubmitting">
              <Save class="h-4 w-4" />
              {{ isSubmitting ? 'Menyimpan...' : 'Simpan Penerima' }}
            </Button>

            <NuxtLink to="/role/mauquf-alaih" class="inline-flex">
              <Button type="button" variant="outline" class="rounded-xl px-5">Batal</Button>
            </NuxtLink>

            <p v-if="isSaved" class="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <CheckCircle2 class="h-4 w-4" />
              Data penerima berhasil disimpan (mode dummy).
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  </div>
</template>
