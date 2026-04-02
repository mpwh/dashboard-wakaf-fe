// ── Types ─────────────────────────────────────────────────────────────────────

export type WorkAreaLevel = 'national' | 'regional' | 'province' | 'city_cluster' | 'other'

export type WorkAreaItem = {
  id: number
  code: string
  name: string
  level: WorkAreaLevel
  description: string | null
  created_at: string
  updated_at: string
}

export type WorkAreaPayload = {
  code: string
  name: string
  level?: WorkAreaLevel
  description?: string | null
}

// ── Composable ────────────────────────────────────────────────────────────────

export const useWorkAreas = () => {
  const items       = useState<WorkAreaItem[]>('work_areas.items', () => [])
  const isLoading   = useState<boolean>('work_areas.loading', () => false)
  const error       = useState<string | null>('work_areas.error', () => null)
  const currentPage = useState<number>('work_areas.page', () => 1)
  const totalPages  = useState<number>('work_areas.totalPages', () => 1)
  const totalItems  = useState<number>('work_areas.totalItems', () => 0)
  const pageSize    = ref(10)

  const fetch = async (params?: Record<string, string | number | null>) => {
    isLoading.value = true
    error.value = null
    try {
      const api = useApi()
      const queryParams: Record<string, any> = {
        page: currentPage.value,
        page_size: pageSize.value,
        ...params
      }
      
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] == null) delete queryParams[key]
      })

      const query = '?' + new URLSearchParams(queryParams as any).toString()
      const res = await api<any>(`/api/work-areas/${query}`)
      
      if (res?.results) {
        items.value = res.results
        totalItems.value = res.count || res.results.length
        totalPages.value = Math.ceil(totalItems.value / pageSize.value)
      } else {
        const data = res?.data ?? res
        items.value = Array.isArray(data) ? data : []
        totalItems.value = items.value.length
        totalPages.value = 1
      }
    } catch (e: any) {
      error.value = e?.data?.message ?? e?.message ?? 'Gagal memuat wilayah kerja.'
      items.value = []
    } finally {
      isLoading.value = false
    }
  }

  const setPage = async (page: number, params?: Record<string, string | number | null>) => {
    currentPage.value = page
    await fetch(params)
  }

  const getById = async (id: number): Promise<WorkAreaItem | null> => {
    try {
      const api = useApi()
      const res = await api<any>(`/api/work-areas/${id}/`)
      return res?.data ?? res
    } catch (e: any) {
      error.value = e?.data?.message ?? e?.message ?? 'Gagal memuat detail.'
      return null
    }
  }

  const create = async (payload: WorkAreaPayload) => {
    error.value = null
    try {
      const api = useApi()
      await api('/api/work-areas/', { method: 'POST', body: payload })
      await fetch()
      return true
    } catch (e: any) {
      error.value = e?.data?.message ?? JSON.stringify(e?.data ?? {}) ?? 'Gagal menambah wilayah kerja.'
      return false
    }
  }

  const update = async (id: number, payload: Partial<WorkAreaPayload>) => {
    error.value = null
    try {
      const api = useApi()
      await api(`/api/work-areas/${id}/`, { method: 'PATCH', body: payload })
      await fetch()
      return true
    } catch (e: any) {
      error.value = e?.data?.message ?? 'Gagal memperbarui wilayah kerja.'
      return false
    }
  }

  const remove = async (id: number) => {
    error.value = null
    try {
      const api = useApi()
      await api(`/api/work-areas/${id}/`, { method: 'DELETE' })
      await fetch()
      return true
    } catch (e: any) {
      error.value = e?.data?.message ?? 'Gagal menghapus wilayah kerja.'
      return false
    }
  }

  return { 
    items, isLoading, error, fetch, getById, create, update, remove,
    currentPage, totalPages, totalItems, pageSize, setPage
  }
}
