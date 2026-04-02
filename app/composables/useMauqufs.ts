type MauqufItem = {
  id: number
  code: string
  name: string
  asset_item_id: number
  asset_kind?: 'general' | 'movable' | 'immovable'
  status: 'draft' | 'active' | 'managed' | 'inactive' | 'archived'
  unit_count?: number
  unit_measure?: string | null
  duration_type: 'perpetual' | 'term'
  waqf_type: 'usage' | 'productive'
  usage_category?: string | null
  management_status?: string | null
  asset_condition_status?: 'functional' | 'damaged' | 'unknown'
  maintenance_status?: 'routine' | 'rare' | 'never' | 'unknown'
  last_inspected_at?: string | null
  appraised_value: string | number | null
  barcode_code?: string | null
  inventory_code?: string | null
  is_complete?: boolean
  location: string | null
  legal_status?: string | null
  description: string | null
  movable_detail?: {
    waqf_date?: string | null
    plate_number?: string | null
    color?: string | null
    asset_custodian_name?: string | null
    asset_custodian_contact?: string | null
  } | null
  immovable_detail?: {
    immovable_asset_code?: string | null
    land_location_detail?: string | null
    ownership_status?: string | null
    zoning_info?: string | null
    usage_description?: string | null
    has_building?: boolean
    boundary_notes?: string | null
    asset_custodian_name?: string | null
    asset_custodian_contact?: string | null
    notes?: string | null
    land_certificates?: Array<{
      id?: number
      certificate_number: string
      waqf_date?: string | null
      land_area?: number | string | null
      land_area_unit?: string
      dimensions?: string | null
      aiw_number?: string | null
      notes?: string | null
    }>
  } | null
  created_at: string
  updated_at: string
}

type MauqufPayload = {
  code: string
  name: string
  asset_item_id?: number
  asset_kind?: 'general' | 'movable' | 'immovable'
  status?: string
  unit_count?: number
  unit_measure?: string | null
  duration_type?: string
  waqf_type?: string
  usage_category?: string | null
  management_status?: string | null
  asset_condition_status?: string
  maintenance_status?: string
  appraised_value?: number | null
  barcode_code?: string | null
  inventory_code?: string | null
  is_complete?: boolean
  location?: string | null
  legal_status?: string | null
  description?: string | null
  movable_detail?: {
    waqf_date?: string | null
    plate_number?: string | null
    color?: string | null
    asset_custodian_name?: string | null
    asset_custodian_contact?: string | null
  } | null
  immovable_detail?: {
    immovable_asset_code?: string | null
    land_location_detail?: string | null
    ownership_status?: string | null
    zoning_info?: string | null
    usage_description?: string | null
    has_building?: boolean
    boundary_notes?: string | null
    asset_custodian_name?: string | null
    asset_custodian_contact?: string | null
    notes?: string | null
  } | null
  land_certificates?: Array<{
    id?: number
    certificate_number: string
    waqf_date?: string | null
    land_area?: number | null
    land_area_unit?: string
    dimensions?: string | null
    aiw_number?: string | null
    notes?: string | null
  }>
}

export const useMauqufs = () => {
  const items = useState<MauqufItem[]>('mauquf.items', () => [])
  const isLoading = useState<boolean>('mauquf.loading', () => false)
  const errorMessage = useState<string | null>('mauquf.error', () => null)

  const currentPage = useState<number>('mauquf.page', () => 1)
  const totalPages = useState<number>('mauquf.totalPages', () => 1)
  const totalItems = useState<number>('mauquf.totalItems', () => 0)
  const pageSize = ref(10)

  const fetchMauqufs = async (params?: Record<string, string | number | null>) => {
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
      const response = await apiFetch<any>(`/api/waqf-assets/${query}`)
      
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
      errorMessage.value = error?.data?.detail || error?.message || 'Gagal memuat data aset wakaf.'
    } finally {
      isLoading.value = false
    }
  }

  const setPage = async (page: number, params?: Record<string, string | number | null>) => {
    currentPage.value = page
    await fetchMauqufs(params)
  }

  const getMauquf = async (id: number): Promise<MauqufItem | null> => {
    isLoading.value = true
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      const response = await apiFetch<any>(`/api/waqf-assets/${id}/`)
      return response?.data || response
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || error?.message || 'Gagal memuat detail aset wakaf.'
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createMauquf = async (payload: MauqufPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch('/api/waqf-assets/', {
        method: 'POST',
        body: payload
      })
      await fetchMauqufs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menambah aset wakaf.'
      return false
    }
  }

  const updateMauquf = async (id: number, payload: MauqufPayload) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/waqf-assets/${id}/`, {
        method: 'PATCH',
        body: payload
      })
      await fetchMauqufs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal memperbarui aset wakaf.'
      return false
    }
  }

  const deleteMauquf = async (id: number) => {
    errorMessage.value = null

    try {
      const apiFetch = useApi()
      await apiFetch(`/api/waqf-assets/${id}/`, {
        method: 'DELETE',
      })
      await fetchMauqufs()
      return true
    } catch (error: any) {
      errorMessage.value = error?.data?.detail || JSON.stringify(error?.data || {}) || error?.message || 'Gagal menghapus aset wakaf.'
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
    fetchMauqufs,
    setPage,
    getMauquf,
    createMauquf,
    updateMauquf,
    deleteMauquf,
  }
}
