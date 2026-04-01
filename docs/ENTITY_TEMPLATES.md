# Entity UI Templates (Copy-Paste Ready)

Template ini dipakai untuk entitas baru agar pattern UI tetap konsisten dengan Design System.

## 1. List Template

```vue
<script setup lang="ts">
import { Plus, Search } from 'lucide-vue-next'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'
import Table from '~/components/ui/table/Table.vue'
import TableHeader from '~/components/ui/table/TableHeader.vue'
import TableBody from '~/components/ui/table/TableBody.vue'
import TableRow from '~/components/ui/table/TableRow.vue'
import TableHead from '~/components/ui/table/TableHead.vue'
import TableCell from '~/components/ui/table/TableCell.vue'
import type { RoleId } from '~/lib/rbac'

const ALLOWED_ROLES: RoleId[] = ['super_admin', 'admin']

definePageMeta({
  allowedRoles: ALLOWED_ROLES,
})

const searchQuery = ref('')
const rows = ref([
  { id: 1, name: 'Sample A', status: 'Aktif' },
  { id: 2, name: 'Sample B', status: 'Nonaktif' },
])

const filteredRows = computed(() => {
  return rows.value.filter(item => item.name.toLowerCase().includes(searchQuery.value.toLowerCase()))
})
</script>

<template>
  <div class="space-y-6">
    <section class="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      <div>
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Entity List</h1>
        <p class="text-sm font-medium text-slate-600">Kelola data entitas dengan pola list standar.</p>
      </div>
      <Button class="gap-2"><Plus class="h-4 w-4" />Tambah</Button>
    </section>

    <Card class="rounded-2xl border-slate-200/70">
      <CardHeader class="p-5 pb-2">
        <div class="relative max-w-md">
          <Search class="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <Input v-model="searchQuery" class="pl-10" placeholder="Cari data..." />
        </div>
      </CardHeader>
      <CardContent class="p-5 pt-3">
        <div class="rounded-xl border border-slate-200">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Aksi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in filteredRows" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.name }}</TableCell>
                <TableCell>{{ row.status }}</TableCell>
                <TableCell class="space-x-2">
                  <Button size="sm" variant="outline">Detail</Button>
                  <Button size="sm">Edit</Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
```

## 2. Form Template

```vue
<script setup lang="ts">
import { Save } from 'lucide-vue-next'
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Input from '~/components/ui/input/Input.vue'
import type { RoleId } from '~/lib/rbac'

const ALLOWED_ROLES: RoleId[] = ['super_admin', 'admin']

definePageMeta({
  allowedRoles: ALLOWED_ROLES,
})

const form = reactive({
  name: '',
  code: '',
  is_active: true,
})

const errorMessage = ref('')
const isSubmitting = ref(false)

const submit = async () => {
  errorMessage.value = ''
  isSubmitting.value = true
  try {
    // Simpan data
+    await new Promise(resolve => setTimeout(resolve, 500))
  } catch (error) {
    errorMessage.value = 'Gagal menyimpan data.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="space-y-6 max-w-3xl">
    <section>
      <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Create / Edit Entity</h1>
      <p class="text-sm font-medium text-slate-600">Form standar untuk entitas baru.</p>
    </section>

    <Card class="rounded-2xl border-slate-200/70">
      <CardHeader>
        <h3 class="text-lg font-bold text-slate-900">Informasi Utama</h3>
      </CardHeader>
      <CardContent class="space-y-4">
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Nama</label>
          <Input v-model="form.name" placeholder="Masukkan nama" />
        </div>
        <div class="space-y-2">
          <label class="text-xs font-bold uppercase tracking-wider text-slate-500">Kode</label>
          <Input v-model="form.code" placeholder="Masukkan kode" />
        </div>
        <label class="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
          <input v-model="form.is_active" type="checkbox" />
          Aktif
        </label>

        <p v-if="errorMessage" class="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
          {{ errorMessage }}
        </p>

        <div class="flex justify-end gap-2">
          <Button variant="outline">Batal</Button>
          <Button class="gap-2" :disabled="isSubmitting" @click="submit">
            <Save class="h-4 w-4" />
            {{ isSubmitting ? 'Menyimpan...' : 'Simpan' }}
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
```

## 3. Detail Template

```vue
<script setup lang="ts">
import Button from '~/components/ui/button/Button.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import type { RoleId } from '~/lib/rbac'

const ALLOWED_ROLES: RoleId[] = ['super_admin', 'admin']

definePageMeta({
  allowedRoles: ALLOWED_ROLES,
})

const detail = ref({
  id: 1,
  name: 'Sample Entity',
  status: 'Aktif',
  description: 'Deskripsi ringkas entity.',
  created_at: '2026-03-27',
})
</script>

<template>
  <div class="space-y-6">
    <section class="flex items-center justify-between gap-3">
      <div>
        <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Entity Detail</h1>
        <p class="text-sm font-medium text-slate-600">Ringkasan informasi dan metadata entity.</p>
      </div>
      <div class="flex gap-2">
        <Button variant="outline">Kembali</Button>
        <Button>Edit</Button>
      </div>
    </section>

    <Card class="rounded-2xl border-slate-200/70">
      <CardHeader>
        <div class="flex items-center justify-between gap-2">
          <h3 class="text-xl font-bold text-slate-900">{{ detail.name }}</h3>
          <Badge variant="success">{{ detail.status }}</Badge>
        </div>
      </CardHeader>
      <CardContent class="space-y-3">
        <div class="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700">ID: {{ detail.id }}</div>
        <div class="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700">Deskripsi: {{ detail.description }}</div>
        <div class="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700">Created at: {{ detail.created_at }}</div>
      </CardContent>
    </Card>
  </div>
</template>
```

## 4. Cara Pakai Cepat

1. Copy salah satu template di atas.
2. Ubah nama entitas, field, dan allowedRoles.
3. Replace data dummy dengan sumber data yang dipakai project.
4. Pastikan visual tetap memakai komponen UI shared.
