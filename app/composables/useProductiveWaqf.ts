export type ProductiveBusinessItem = {
  id: number
  name: string
  business_type: string
  status: 'planned' | 'active' | 'paused' | 'closed'
  start_date: string | null
  end_date: string | null
  capital_value: string | number | null
  primary_asset_name: string | null
  latest_financial_report: {
    id: number
    period_start: string
    period_end: string
    distributable_profit: string | number
  } | null
  description?: string | null
  waqf_assets?: any[]
  capital_sources?: any[]
  allocation_rules?: any[]
  financial_reports?: any[]
  distribution_batches?: any[]
  attachments?: any[]
  created_at: string
  updated_at: string
}

export type ProductiveBusinessPayload = {
  name: string
  business_type: string
  status?: string
  start_date?: string | null
  end_date?: string | null
  capital_value?: number | null
  description?: string | null
  waqf_assets?: any[]
  capital_sources?: any[]
  allocation_rules?: any[]
}

export const useProductiveWaqf = () => {
  const items = useState<ProductiveBusinessItem[]>('productive_waqf.items', () => [])
  const isLoading = useState<boolean>('productive_waqf.loading', () => false)
  const errorMessage = useState<string | null>('productive_waqf.error', () => null)
  const currentPage = useState<number>('productive_waqf.page', () => 1)
  const totalPages = useState<number>('productive_waqf.totalPages', () => 1)
  const totalItems = useState<number>('productive_waqf.totalItems', () => 0)
  const pageSize = ref(10)

  const fetchBusinesses = async (params?: Record<string, string | number | null>) => {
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
      const response = await apiFetch<any>(`/api/productive-businesses/${query}`)
      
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
      errorMessage.value = error?.data?.detail || error?.data?.message || error?.message || 'Gagal memuat data usaha produktif.'
    } finally {
      isLoading.value = false
    }
  }

  const setPage = async (page: number, params?: Record<string, string | number | null>) => {
    currentPage.value = page
    await fetchBusinesses(params)
  }

  const getBusiness = async (id: number): Promise<ProductiveBusinessItem | null> => {
    isLoading.value = true
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      const response = await apiFetch<any>(`/api/productive-businesses/${id}/`)
      return response?.data || response
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || error?.data?.message || error?.message || 'Gagal memuat detail usaha produktif.'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createBusiness = async (payload: ProductiveBusinessPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch('/api/productive-businesses/', {
        method: 'POST',
        body: payload,
      })
      await fetchBusinesses()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || error?.data?.message || JSON.stringify(error?.data || {}) || 'Gagal menambah usaha produktif.'
      return false
    }
  }

  const updateBusiness = async (id: number, payload: ProductiveBusinessPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/productive-businesses/${id}/`, {
        method: 'PATCH',
        body: payload,
      })
      await fetchBusinesses()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || error?.data?.message || JSON.stringify(error?.data || {}) || 'Gagal memperbarui usaha produktif.'
      return false
    }
  }

  const deleteBusiness = async (id: number) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/productive-businesses/${id}/`, {
        method: 'DELETE',
      })
      await fetchBusinesses()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || error?.data?.message || 'Gagal menghapus usaha produktif.'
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
    fetchBusinesses,
    setPage,
    getBusiness,
    createBusiness,
    updateBusiness,
    deleteBusiness,
  }
}
