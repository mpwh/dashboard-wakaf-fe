<script setup lang="ts">
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-vue-next'

const props = defineProps<{
  currentPage: number
  totalPages: number
  totalItems?: number
  pageSize: number
  isLoading?: boolean
}>()

const emit = defineEmits<{
  (e: 'change', page: number): void
}>()

const handlePageChange = (page: number) => {
  if (page < 1 || page > props.totalPages || props.isLoading) return
  emit('change', page)
}

const visiblePages = computed(() => {
  const delta = 2
  const range = []
  const rangeWithDots = []
  let l

  for (let i = 1; i <= props.totalPages; i++) {
    if (i === 1 || i === props.totalPages || (i >= props.currentPage - delta && i <= props.currentPage + delta)) {
      range.push(i)
    }
  }

  for (let i of range) {
    if (l) {
      if (i - l === 2) {
        rangeWithDots.push(l + 1)
      } else if (i - l !== 1) {
        rangeWithDots.push('...')
      }
    }
    rangeWithDots.push(i)
    l = i
  }

  return rangeWithDots
})
</script>

<template>
  <div class="flex items-center justify-between px-2 py-4">
    <div class="hidden sm:block">
      <p v-if="totalItems !== undefined" class="text-xs text-muted-foreground">
        Menampilkan <span class="font-bold text-foreground">{{ (currentPage - 1) * pageSize + 1 }}</span>
        sampai <span class="font-bold text-foreground">{{ Math.min(currentPage * pageSize, totalItems) }}</span>
        dari <span class="font-bold text-foreground">{{ totalItems }}</span> hasil
      </p>
    </div>

    <div class="flex items-center gap-1.5 ml-auto">
      <!-- First Page -->
      <button
        @click="handlePageChange(1)"
        :disabled="currentPage === 1 || isLoading"
        class="flex h-8 w-8 items-center justify-center rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50 transition-all transition-colors"
      >
        <ChevronsLeft class="h-4 w-4" />
      </button>

      <!-- Prev Page -->
      <button
        @click="handlePageChange(currentPage - 1)"
        :disabled="currentPage === 1 || isLoading"
        class="flex h-8 w-8 items-center justify-center rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50 transition-all transition-colors"
      >
        <ChevronLeft class="h-4 w-4" />
      </button>

      <!-- Page Numbers -->
      <div class="flex items-center gap-1 mx-1">
        <template v-for="(p, idx) in visiblePages" :key="idx">
          <span v-if="p === '...'" class="px-2 text-xs text-muted-foreground">...</span>
          <button
            v-else
            @click="handlePageChange(p as number)"
            :class="[
              'flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition-all',
              currentPage === p
                ? 'bg-primary text-white shadow-md shadow-primary/20'
                : 'border bg-white text-slate-600 hover:bg-slate-50'
            ]"
            :disabled="isLoading"
          >
            {{ p }}
          </button>
        </template>
      </div>

      <!-- Next Page -->
      <button
        @click="handlePageChange(currentPage + 1)"
        :disabled="currentPage === totalPages || isLoading"
        class="flex h-8 w-8 items-center justify-center rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50 transition-all transition-colors"
      >
        <ChevronRight class="h-4 w-4" />
      </button>

      <!-- Last Page -->
      <button
        @click="handlePageChange(totalPages)"
        :disabled="currentPage === totalPages || isLoading"
        class="flex h-8 w-8 items-center justify-center rounded-lg border bg-white hover:bg-slate-50 disabled:opacity-50 transition-all transition-colors"
      >
        <ChevronsRight class="h-4 w-4" />
      </button>
    </div>
  </div>
</template>
