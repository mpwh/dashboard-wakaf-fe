export type MauqufAlaihItem = {
  id: number
  name: string
  mauquf_alaih_type: 'individual' | 'group_institution' | string
  user_id: number | null
  representative_id: number | null
  description: string | null
  created_at: string
  updated_at: string
}

export type MauqufAlaihPayload = {
  name: string
  mauquf_alaih_type: 'individual' | 'group_institution'
  description?: string | null
  user_id?: number | null
  representative_id?: number | null
}

export const useMauqufAlaih = () => {
  const items = useState<MauqufAlaihItem[]>('mauquf_alaih.items', () => [])
  const isLoading = useState<boolean>('mauquf_alaih.loading', () => false)
  const errorMessage = useState<string | null>('mauquf_alaih.error', () => null)
  const currentPage = useState<number>('mauquf_alaih.page', () => 1)
  const totalPages = useState<number>('mauquf_alaih.totalPages', () => 1)
  const totalItems = useState<number>('mauquf_alaih.totalItems', () => 0)
  const pageSize = ref(10)

  const fetchItems = async (params?: Record<string, string | number | null>) => {
    isLoading.value = true
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      const queryParams: Record<string, any> = {
        page: currentPage.value,
        page_size: pageSize.value,
        ...params
      }
      
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] == null) delete queryParams[key]
      })

      const query = '?' + new URLSearchParams(queryParams as any).toString()
      const response = await apiFetch<any>(`/api/mauquf-alaih/${query}`)
      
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
      errorMessage.value = error?.data?.detail || error?.message || 'Gagal memuat data mauquf alaih.'
    } finally {
      isLoading.value = false
    }
  }

  const setPage = async (page: number, params?: Record<string, string | number | null>) => {
    currentPage.value = page
    await fetchItems(params)
  }

  const getItem = async (id: number): Promise<MauqufAlaihItem | null> => {
    isLoading.value = true
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      const response = await apiFetch<any>(`/api/mauquf-alaih/${id}/`)
      return response?.data || response
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || error?.message || 'Gagal memuat detail mauquf alaih.'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createItem = async (payload: MauqufAlaihPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch('/api/mauquf-alaih/', {
        method: 'POST',
        body: payload
      })
      await fetchItems()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menambah mauquf alaih.'
      return false
    }
  }

  const updateItem = async (id: number, payload: MauqufAlaihPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/mauquf-alaih/${id}/`, {
        method: 'PATCH',
        body: payload
      })
      await fetchItems()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal memperbarui mauquf alaih.'
      return false
    }
  }

  const deleteItem = async (id: number) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/mauquf-alaih/${id}/`, {
        method: 'DELETE',
      })
      await fetchItems()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menghapus mauquf alaih.'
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
    fetchItems,
    setPage,
    getItem,
    createItem,
    updateItem,
    deleteItem,
  }
}
