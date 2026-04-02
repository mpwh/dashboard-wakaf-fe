<script setup lang="ts">
import { ClipboardList, User, Search, Eye } from 'lucide-vue-next'
import { useAuditLogs } from '~/composables/useProductiveWaqfModules'
import Pagination from '~/components/ui/Pagination.vue'

definePageMeta({ layout: 'default' })
useHead({ title: 'Log Audit – Wakaf Produktif' })

const { 
  items, isLoading, error, fetch, 
  currentPage, totalPages, totalItems, pageSize, setPage 
} = useAuditLogs()

const searchQuery = ref('')
const debouncedSearch = ref('')

let timer: any
watch(searchQuery, (val) => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    debouncedSearch.value = val
    currentPage.value = 1
    fetch({ search: val })
  }, 500)
})

const handlePageChange = (page: number) => {
  setPage(page, { search: debouncedSearch.value })
}

onMounted(() => fetch())
</script>

<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 class="text-2xl font-black text-foreground">Log Audit</h1>
        <p class="text-sm text-muted-foreground mt-1">Riwayat perubahan dan aktivitas pada usaha wakaf produktif</p>
      </div>

      <div class="relative w-full max-w-sm">
        <Search class="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <input v-model="searchQuery" type="text" placeholder="Cari aktivitas..." class="w-full rounded-xl border bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
      </div>
    </div>

    <div v-if="error" class="rounded-xl bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm font-semibold text-destructive">{{ error }}</div>
    
    <div v-if="isLoading" class="flex justify-center py-16">
      <div class="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
    </div>

    <div v-else class="space-y-6">
      <div class="space-y-2">
        <div v-for="item in items" :key="item.id"
          class="flex items-start gap-4 rounded-2xl border bg-card p-4 hover:shadow-sm transition-all">
          <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted">
            <ClipboardList class="h-4 w-4 text-muted-foreground" />
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-sm font-black text-foreground">{{ item.action }}</span>
              <span v-if="item.object_type" class="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground uppercase">
                {{ item.object_type }} #{{ item.object_id }}
              </span>
            </div>
            <p v-if="item.description" class="text-xs text-muted-foreground mt-0.5">{{ item.description }}</p>
            <div class="flex items-center gap-3 mt-1.5 text-[10px] font-semibold text-muted-foreground">
              <span class="flex items-center gap-1"><User class="h-3 w-3" /> {{ item.actor_name ?? `User #${item.actor}` }}</span>
              <span>{{ new Date(item.logged_at).toLocaleString('id-ID') }}</span>
            </div>
            <div class="flex justify-end mt-3">
              <NuxtLink :to="`/audit-logs/${item.id}`">
                <button class="rounded-lg p-2 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-all">
                  <Eye class="h-4 w-4" />
                </button>
              </NuxtLink>
            </div>
          </div>
        </div>

        <div v-if="items.length === 0" class="rounded-2xl border border-dashed p-12 text-center text-sm text-muted-foreground">
          Belum ada log audit.
        </div>
      </div>

      <!-- Pagination -->
      <Pagination 
        v-if="totalPages > 1"
        :current-page="currentPage" 
        :total-pages="totalPages" 
        :total-items="totalItems"
        :page-size="pageSize"
        :is-loading="isLoading"
        @change="handlePageChange"
      />
    </div>
  </div>
</template>

