export type NazhirItem = {
  id: number
  name: string
  nazhir_type: 'individual' | 'organization' | string
  user_id: number | null
  representative_id: number | null
  location_code: string | null
  description: string | null
  created_at: string
  updated_at: string
}

export type NazhirPayload = {
  name: string
  nazhir_type: 'individual' | 'organization'
  user_id?: number | null
  representative_id?: number | null
  location_code?: string | null
  description?: string | null
}

export const useNazhirs = () => {
  const items = useState<NazhirItem[]>('nazhir.items', () => [])
  const isLoading = useState<boolean>('nazhir.loading', () => false)
  const errorMessage = useState<string | null>('nazhir.error', () => null)
  const currentPage = useState<number>('nazhir.page', () => 1)
  const totalPages = useState<number>('nazhir.totalPages', () => 1)
  const totalItems = useState<number>('nazhir.totalItems', () => 0)
  const pageSize = ref(10)

  const fetchNazhirs = async (params?: Record<string, string | number | null>) => {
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
      const response = await apiFetch<any>(`/api/nazhirs/${query}`)
      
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
      errorMessage.value = error?.data?.detail || error?.message || 'Gagal memuat data nazhir.'
    } finally {
      isLoading.value = false
    }
  }

  const setPage = async (page: number, params?: Record<string, string | number | null>) => {
    currentPage.value = page
    await fetchNazhirs(params)
  }

  const getNazhir = async (id: number): Promise<NazhirItem | null> => {
    isLoading.value = true
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      const response = await apiFetch<any>(`/api/nazhirs/${id}/`)
      return response?.data || response
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || error?.message || 'Gagal memuat detail nazhir.'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createNazhir = async (payload: NazhirPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch('/api/nazhirs/', {
        method: 'POST',
        body: payload
      })
      await fetchNazhirs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menambah nazhir.'
      return false
    }
  }

  const updateNazhir = async (id: number, payload: NazhirPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/nazhirs/${id}/`, {
        method: 'PATCH',
        body: payload
      })
      await fetchNazhirs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal memperbarui nazhir.'
      return false
    }
  }

  const deleteNazhir = async (id: number) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/nazhirs/${id}/`, {
        method: 'DELETE',
      })
      await fetchNazhirs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menghapus nazhir.'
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
    fetchNazhirs,
    setPage,
    getNazhir,
    createNazhir,
    updateNazhir,
    deleteNazhir,
  }
}
