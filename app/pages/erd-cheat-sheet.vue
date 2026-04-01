<script setup lang="ts">
import { Database, GitBranch, LayoutTemplate, Link2, Users } from 'lucide-vue-next'
import RoleAccessNote from '~/components/auth/RoleAccessNote.vue'
import Card from '~/components/ui/card/Card.vue'
import CardHeader from '~/components/ui/card/CardHeader.vue'
import CardContent from '~/components/ui/card/CardContent.vue'
import Badge from '~/components/ui/badge/Badge.vue'
import { ADMIN_ONLY_ROLES } from '~/lib/rbac'

definePageMeta({
  allowedRoles: ADMIN_ONLY_ROLES,
})

const entities = [
  {
    name: 'Organization',
    owner: 'Super Admin',
    screens: ['List', 'Create Modal', 'Toggle Active', 'Delete'],
    relation: 'Parent of Branch',
    route: '/super-admin',
  },
  {
    name: 'Branch',
    owner: 'Super Admin',
    screens: ['List', 'Create Modal', 'Toggle Active', 'Delete'],
    relation: 'Belongs to Organization',
    route: '/super-admin',
  },
  {
    name: 'User',
    owner: 'Super Admin',
    screens: ['List', 'Create Modal', 'Toggle Active', 'Delete'],
    relation: 'Has many Scoped Assignments',
    route: '/super-admin',
  },
  {
    name: 'UserRoleAssignment',
    owner: 'Super Admin',
    screens: ['Edit Scoped Access Modal'],
    relation: 'role + scope_type + scope_id',
    route: '/super-admin',
  },
  {
    name: 'Mauquf (Asset)',
    owner: 'Admin/Nazhir',
    screens: ['List', 'Create Wizard', 'Detail'],
    relation: 'Linked to Wakif + Location context',
    route: '/assets',
  },
  {
    name: 'Wakif',
    owner: 'Admin/Nazhir/Wakif',
    screens: ['List + ringkasan kontribusi (role workspace)'],
    relation: 'One wakif can contribute many assets',
    route: '/role/wakif',
  },
]

const checklist = [
  'Tentukan istilah UI dari nama entitas ERD.',
  'Pilih pattern layar: List, Form, Detail, atau Wizard.',
  'Tentukan relasi yang wajib terlihat di UI.',
  'Set allowedRoles dan sinkronkan dengan menu sidebar.',
  'Gunakan komponen UI shared (Button, Card, Input, Badge, Table).',
  'Sediakan state: loading, empty, error, success.',
  'Tambahkan dummy data representatif untuk validasi UX.',
]
</script>

<template>
  <div class="space-y-8 pb-10">
    <section class="rounded-3xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-sky-50 p-6 shadow-sm">
      <p class="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Internal</p>
      <h1 class="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">ERD Mapping Cheat Sheet</h1>
      <p class="mt-2 max-w-2xl text-sm font-medium text-slate-600">
        Ringkasan cepat untuk tim produk/dev agar mapping ERD ke layar tetap konsisten.
      </p>
      <div class="mt-3">
        <RoleAccessNote :roles="ADMIN_ONLY_ROLES" />
      </div>
    </section>

    <section class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <Card v-for="entity in entities" :key="entity.name" class="rounded-2xl border-slate-200/70">
        <CardHeader class="p-5 pb-2">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-lg font-extrabold tracking-tight text-slate-900">{{ entity.name }}</h3>
            <Badge variant="secondary">{{ entity.owner }}</Badge>
          </div>
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Route: {{ entity.route }}</p>
        </CardHeader>
        <CardContent class="space-y-3 p-5 pt-2">
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Screens</p>
            <ul class="mt-1 space-y-1">
              <li v-for="screen in entity.screens" :key="screen" class="text-sm font-medium text-slate-700">- {{ screen }}</li>
            </ul>
          </div>
          <div>
            <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Relasi Penting</p>
            <p class="mt-1 text-sm font-medium text-slate-700">{{ entity.relation }}</p>
          </div>
        </CardContent>
      </Card>
    </section>

    <section class="grid gap-6 xl:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70 xl:col-span-2">
        <CardHeader class="p-5 pb-2">
          <div class="flex items-center gap-2">
            <LayoutTemplate class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Template Mapping Rule</h3>
          </div>
        </CardHeader>
        <CardContent class="space-y-3 p-5 pt-2">
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-700">
            List: Header + CTA + Filter/Search + Table/Card list + Empty state.
          </div>
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-700">
            Form: Group per section, validasi jelas, tombol Simpan/Batal konsisten.
          </div>
          <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-700">
            Detail: Identity block + metadata + relasi terkait + timeline/audit (jika ada).
          </div>
          <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">
            Rule critical: untuk scope BRANCH, organization harus dipilih dulu baru branch.
          </div>
        </CardContent>
      </Card>

      <Card class="rounded-2xl border-slate-200/70">
        <CardHeader class="p-5 pb-2">
          <div class="flex items-center gap-2">
            <Users class="h-4 w-4 text-emerald-700" />
            <h3 class="text-xl font-extrabold tracking-tight text-slate-900">Checklist</h3>
          </div>
        </CardHeader>
        <CardContent class="space-y-2 p-5 pt-2">
          <div v-for="item in checklist" :key="item" class="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700">
            {{ item }}
          </div>
        </CardContent>
      </Card>
    </section>

    <section class="grid gap-4 sm:grid-cols-3">
      <Card class="rounded-2xl border-slate-200/70">
        <CardContent class="p-5">
          <div class="flex items-center gap-2">
            <Database class="h-4 w-4 text-emerald-700" />
            <p class="text-sm font-extrabold text-slate-900">Entity-first UI</p>
          </div>
          <p class="mt-2 text-sm font-medium text-slate-600">Naming layar mengikuti istilah ERD agar komunikasi lintas tim lurus.</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70">
        <CardContent class="p-5">
          <div class="flex items-center gap-2">
            <GitBranch class="h-4 w-4 text-emerald-700" />
            <p class="text-sm font-extrabold text-slate-900">Relasi harus terlihat</p>
          </div>
          <p class="mt-2 text-sm font-medium text-slate-600">Relasi parent-child (Organization-Branch) wajib eksplisit di flow input.</p>
        </CardContent>
      </Card>
      <Card class="rounded-2xl border-slate-200/70">
        <CardContent class="p-5">
          <div class="flex items-center gap-2">
            <Link2 class="h-4 w-4 text-emerald-700" />
            <p class="text-sm font-extrabold text-slate-900">Role-policy sync</p>
          </div>
          <p class="mt-2 text-sm font-medium text-slate-600">allowedRoles page dan visibilitas menu harus selalu sinkron.</p>
        </CardContent>
      </Card>
    </section>
  </div>
</template>
