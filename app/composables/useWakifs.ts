type WakifItem = {
  id: number
  name: string
  wakif_type: 'personal' | 'collective' | string
  user_id: number | null
  representative_id: number | null
  description: string | null
  member_user_ids: number[]
  created_at: string
  updated_at: string
}

type WakifPayload = {
  name: string
  wakif_type: 'personal' | 'collective'
  description?: string | null
  representative_id?: number | null
  user_id?: number | null
  member_user_ids?: number[]
}

export const useWakifs = () => {
  const items = useState<WakifItem[]>('wakif.items', () => [])
  const isLoading = useState<boolean>('wakif.loading', () => false)
  const errorMessage = useState<string | null>('wakif.error', () => null)
  const currentPage = useState<number>('wakif.page', () => 1)
  const totalPages = useState<number>('wakif.totalPages', () => 1)
  const totalItems = useState<number>('wakif.totalItems', () => 0)
  const pageSize = ref(10)

  const fetchWakifs = async (params?: Record<string, string | number | null>) => {
    isLoading.value = true
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      const queryParams: Record<string, any> = {
        page: currentPage.value,
        page_size: pageSize.value,
        ...params
      }
      
      // Remove null/undefined values
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] == null) delete queryParams[key]
      })

      const query = '?' + new URLSearchParams(queryParams as any).toString()
      const response = await apiFetch<any>(`/api/wakifs/${query}`)
      
      if (response?.results) {
        items.value = response.results
        totalItems.value = response.count || response.results.length
        totalPages.value = Math.ceil(totalItems.value / pageSize.value)
      } else {
        const data = response?.data ?? response
        items.value = Array.isArray(data) ? data : []
        totalItems.value = items.value.length
        totalPages.value = 1
      }
    } catch (error: any) {
      items.value = []
      errorMessage.value = error?.data?.detail || error?.message || 'Gagal memuat data wakif.'
    } finally {
      isLoading.value = false
    }
  }

  const setPage = async (page: number, params?: Record<string, string | number | null>) => {
    currentPage.value = page
    await fetchWakifs(params)
  }

  const getWakif = async (id: number): Promise<WakifItem | null> => {
    isLoading.value = true
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      const response = await apiFetch<any>(`/api/wakifs/${id}/`)
      return response?.data || response
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || error?.message || 'Gagal memuat detail wakif.'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createWakif = async (payload: WakifPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch('/api/wakifs/', {
        method: 'POST',
        body: {
          ...payload,
          description: payload.description || '',
          representative_id: payload.representative_id ?? null,
          user_id: payload.user_id ?? null,
          member_user_ids: payload.member_user_ids ?? [],
        },
      })
      await fetchWakifs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menambah wakif.'
      return false
    }
  }

  const updateWakif = async (id: number, payload: WakifPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/wakifs/${id}/`, {
        method: 'PATCH',
        body: {
          ...payload,
          description: payload.description || '',
          representative_id: payload.representative_id ?? null,
          user_id: payload.user_id ?? null,
          member_user_ids: payload.member_user_ids ?? [],
        },
      })
      await fetchWakifs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal memperbarui wakif.'
      return false
    }
  }

  const deleteWakif = async (id: number) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/wakifs/${id}/`, {
        method: 'DELETE',
      })
      await fetchWakifs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menghapus wakif.'
      return false
    }
  }

  return {
    items,
    isLoading,
    errorMessage,
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    fetchWakifs,
    setPage,
    getWakif,
    createWakif,
    updateWakif,
    deleteWakif,
  }
}
