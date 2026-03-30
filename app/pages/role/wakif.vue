<script setup lang="ts">
import {
  Pencil,
  RefreshCw,
  Trash2,
  UserCircle2,
  Users,
  Users2,
} from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Button from '~/components/ui/button/Button.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import { useWakifs } from '~/composables/useWakifs'

const allowedRoles = ['super_admin', 'admin', 'wakif']
const {
  items: wakifRows,
  isLoading,
  errorMessage,
  fetchWakifs,
  createWakif,
  updateWakif,
  deleteWakif,
} = useWakifs()

const personalCount = computed(() => wakifRows.value.filter(item => item.wakif_type === 'personal').length)
const collectiveCount = computed(() => wakifRows.value.filter(item => item.wakif_type === 'collective').length)

const isSaving = ref(false)
const isFormOpen = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  name: '',
  wakif_type: 'personal' as 'personal' | 'collective',
  description: '',
})

const formatType = (value: string) => {
  if (value === 'personal') return 'Personal'
  if (value === 'collective') return 'Collective'
  return value
}

const openCreateForm = () => {
  editingId.value = null
  form.name = ''
  form.wakif_type = 'personal'
  form.description = ''
  isFormOpen.value = true
}

const openEditForm = (id: number) => {
  const target = wakifRows.value.find(item => item.id === id)
  if (!target) return

  editingId.value = target.id
  form.name = target.name
  form.wakif_type = (target.wakif_type === 'collective' ? 'collective' : 'personal')
  form.description = target.description || ''
  isFormOpen.value = true
}

const closeForm = () => {
  isFormOpen.value = false
}

const submitForm = async () => {
  if (!form.name.trim()) return

  isSaving.value = true
  const payload = {
    name: form.name.trim(),
    wakif_type: form.wakif_type,
    description: form.description.trim(),
  }

  const isSuccess = editingId.value
    ? await updateWakif(editingId.value, payload)
    : await createWakif(payload)

  isSaving.value = false
  if (isSuccess) closeForm()
}

const onDelete = async (id: number, name: string) => {
  if (!confirm(`Hapus wakif \"${name}\"?`)) return
  await deleteWakif(id)
}

onMounted(() => {
  fetchWakifs()
})

definePageMeta({
  allowedRoles,
})
</script>

<template>
  <div class="space-y-8 animate-in fade-in duration-500">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-amber-50 p-6 shadow-sm">
      <div class="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div class="space-y-2">
          <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Role Workspace</p>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Menu Wakif</h1>
          <p class="max-w-2xl text-sm font-medium text-slate-600">
            Menampilkan data wakif langsung dari backend sesuai isi tabel wakif (bukan dummy data).
          </p>
          <RoleAccessNote :roles="allowedRoles" />
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <Button class="w-fit gap-2 rounded-xl px-5" :disabled="isLoading" @click="fetchWakifs">
            <RefreshCw class="h-4 w-4" :class="isLoading ? 'animate-spin' : ''" />
            Refresh Data
          </Button>
          <Button class="w-fit gap-2 rounded-xl px-5" @click="openCreateForm">
            Tambah Wakif
          </Button>
        </div>
      </div>
    </section>

    <Card v-if="isFormOpen" class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
      <CardHeader class="p-6 pb-2">
        <h3 class="text-xl font-extrabold tracking-tight text-slate-900">
          {{ editingId ? 'Edit Wakif' : 'Tambah Wakif' }}
        </h3>
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Terhubung langsung ke backend CRUD</p>
      </CardHeader>
      <CardContent class="grid gap-4 p-6 pt-4 md:grid-cols-2">
        <div class="space-y-2 md:col-span-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Nama Wakif</label>
          <input
            v-model="form.name"
            type="text"
            class="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="Masukkan nama wakif"
          />
        </div>

        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Tipe Wakif</label>
          <select
            v-model="form.wakif_type"
            class="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
          >
            <option value="personal">Personal</option>
            <option value="collective">Collective</option>
          </select>
        </div>

        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-600">Deskripsi</label>
          <input
            v-model="form.description"
            type="text"
            class="h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            placeholder="Keterangan singkat wakif"
          />
        </div>

        <div class="md:col-span-2 flex items-center gap-2">
          <Button class="gap-2" :disabled="isSaving" @click="submitForm">
            {{ isSaving ? 'Menyimpan...' : (editingId ? 'Simpan Perubahan' : 'Simpan Wakif') }}
          </Button>
          <Button variant="outline" @click="closeForm">Batal</Button>
        </div>
      </CardContent>
    </Card>

    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Total Wakif</p>
            <div class="rounded-lg bg-emerald-50 p-2 text-emerald-700"><Users class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ wakifRows.length }}</p>
          <p class="text-xs font-medium text-slate-500">Jumlah record di tabel wakif</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Wakif Personal</p>
            <div class="rounded-lg bg-sky-50 p-2 text-sky-700"><UserCircle2 class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ personalCount }}</p>
          <p class="text-xs font-medium text-slate-500">Tipe personal</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70 bg-white shadow-sm">
        <CardContent class="p-5">
          <div class="mb-3 flex items-center justify-between">
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Wakif Collective</p>
            <div class="rounded-lg bg-amber-50 p-2 text-amber-700"><Users2 class="h-4 w-4" /></div>
          </div>
          <p class="text-2xl font-extrabold tracking-tight text-slate-900">{{ collectiveCount }}</p>
          <p class="text-xs font-medium text-slate-500">Tipe collective</p>
        </CardContent>
      </Card>
    </section>

    <Card class="rounded-3xl border-slate-200/70 bg-white shadow-sm">
      <CardHeader class="p-6 pb-2">
        <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Daftar Wakif</h3>
        <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Sumber data: backend /api/wakifs/</p>
      </CardHeader>
      <CardContent class="space-y-3 p-6 pt-3">
        <div
          v-if="errorMessage"
          class="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700"
        >
          {{ errorMessage }}
        </div>

        <div
          v-if="!isLoading && !errorMessage && wakifRows.length === 0"
          class="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center text-sm font-semibold text-slate-500"
        >
          Data wakif kosong.
        </div>

        <div v-for="row in wakifRows" :key="row.id" class="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/40">
          <div class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p class="text-base font-bold text-slate-900">{{ row.name }}</p>
              <p class="text-sm font-medium text-slate-500">
                ID {{ row.id }} • {{ formatType(row.wakif_type) }} • Member {{ row.member_user_ids?.length || 0 }}
              </p>
            </div>
            <div class="flex flex-wrap items-center gap-3 justify-end">
              <Badge :variant="row.wakif_type === 'collective' ? 'warning' : 'success'">{{ formatType(row.wakif_type) }}</Badge>
              <p class="max-w-xs text-xs font-medium text-slate-500">{{ row.description || '-' }}</p>
              <Button size="sm" variant="outline" class="gap-1.5" @click="openEditForm(row.id)">
                <Pencil class="h-3.5 w-3.5" />
                Edit
              </Button>
              <Button size="sm" variant="outline" class="gap-1.5 text-rose-600 hover:text-rose-700" @click="onDelete(row.id, row.name)">
                <Trash2 class="h-3.5 w-3.5" />
                Hapus
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
