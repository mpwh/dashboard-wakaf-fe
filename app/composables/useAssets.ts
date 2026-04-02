type AssetItemRef = {
  id: number
  name: string
  description?: string | null
  asset_type?: {
    id: number
    name: string
    category?: {
      id: number
      name: string
    }
  }
}

type AssetListItem = {
  id: number
  code: string
  name: string
  asset_item: AssetItemRef
  asset_kind: 'general' | 'movable' | 'immovable'
  waqf_type: 'usage' | 'productive'
  status: string
  asset_condition_status: string
  maintenance_status: string
  legal_status: string | null
  location: string | null
  primary_wakif_names: string[]
  primary_nazhir_names: string[]
  appraised_value?: string | number | null
  description?: string | null
  created_at: string
  updated_at: string
}

type AssetDetailItem = AssetListItem & {
  unit_count?: number
  unit_measure?: string | null
  duration_type?: 'perpetual' | 'term'
  usage_category?: string | null
  management_status?: string | null
  last_inspected_at?: string | null
  barcode_code?: string | null
  inventory_code?: string | null
  is_complete?: boolean
  wakifs?: Array<{ wakif_id: number; wakif_name: string; is_primary: boolean; notes: string | null }>
  nazhirs?: Array<{ nazhir_id: number; nazhir_name: string; assignment_type: string | null; is_primary: boolean; start_date: string | null; end_date: string | null; notes: string | null }>
  beneficiaries?: Array<{ mauquf_alaih_id: number; mauquf_alaih_name: string; is_primary: boolean; notes: string | null }>
  movable_detail?: any
  immovable_detail?: any
  documents?: any[]
  inspection_logs?: any[]
  shigats?: any[]
}

type AssetPayload = {
  code: string
  name: string
  asset_item_id: number | string
  status?: string
  duration_type?: string
  waqf_type?: string
  location?: string | null
  description?: string | null
  appraised_value?: number | null
  unit_count?: number
  unit_measure?: string | null
  legal_status?: string | null
}

const normalizeApiList = (response: any) => {
  const data = response?.data ?? response
  if (Array.isArray(data)) return data
  if (Array.isArray(response?.results)) return response.results
  return []
}

export const useAssets = () => {
  const assets = useState<AssetListItem[]>('assets.items', () => [])
  const asset = useState<AssetDetailItem | null>('assets.detail', () => null)
  const stats = useState('assets.stats', () => ({
    totalAssets: 0,
    totalValue: 0,
    goodConditionPercent: 0,
    activeWakifCount: 0,
  }))
  const isLoading = useState<boolean>('assets.loading', () => false)
  const error = useState<string | null>('assets.error', () => null)
  const currentPage = useState<number>('assets.page', () => 1)
  const totalPages = useState<number>('assets.totalPages', () => 1)
  const totalItems = useState<number>('assets.totalItems', () => 0)
  const pageSize = ref(1000)

  const recomputeStats = () => {
    const totalAssets = assets.value.length
    const totalValue = assets.value.reduce((sum, item) => sum + Number(item.appraised_value ?? 0), 0)
    const goodConditionCount = assets.value.filter(item => item.asset_condition_status === 'functional').length
    const activeWakifCount = new Set(assets.value.flatMap(item => item.primary_wakif_names)).size

    stats.value = {
      totalAssets,
      totalValue,
      goodConditionPercent: totalAssets ? Math.round((goodConditionCount / totalAssets) * 100) : 0,
      activeWakifCount,
    }
  }

  const fetchAssets = async (params?: Record<string, string | number | null>) => {
    isLoading.value = true
    error.value = null

    try {
      const api = useApi()
      const queryParams: Record<string, any> = {
        page: currentPage.value,
        page_size: pageSize.value,
        ...params,
      }

      Object.keys(queryParams).forEach((key) => {
        if (queryParams[key] == null || queryParams[key] === '') delete queryParams[key]
      })

      const query = '?' + new URLSearchParams(queryParams as any).toString()
      const response = await api<any>(`/api/waqf-assets/${query}`)
      const data = response?.data ?? response

      if (Array.isArray(data?.results)) {
        assets.value = data.results
        totalItems.value = data.count || data.results.length
        totalPages.value = Math.ceil(totalItems.value / pageSize.value)
      } else if (Array.isArray(data)) {
        assets.value = data
        totalItems.value = data.length
        totalPages.value = 1
      } else {
        assets.value = []
        totalItems.value = 0
        totalPages.value = 1
      }

      recomputeStats()
    } catch (e: any) {
      assets.value = []
      totalItems.value = 0
      totalPages.value = 1
      stats.value = {
        totalAssets: 0,
        totalValue: 0,
        goodConditionPercent: 0,
        activeWakifCount: 0,
      }
      error.value = e?.data?.message ?? e?.data?.detail ?? e?.message ?? 'Gagal memuat data aset wakaf.'
    } finally {
      isLoading.value = false
    }
  }

  const setPage = async (page: number, params?: Record<string, string | number | null>) => {
    currentPage.value = page
    await fetchAssets(params)
  }

  const getAsset = async (id: number): Promise<AssetDetailItem | null> => {
    isLoading.value = true
    error.value = null

    try {
      const api = useApi()
      const response = await api<any>(`/api/waqf-assets/${id}/`)
      asset.value = response?.data ?? response
      return asset.value
    } catch (e: any) {
      error.value = e?.data?.message ?? e?.data?.detail ?? e?.message ?? 'Gagal memuat detail aset wakaf.'
      asset.value = null
      return null
    } finally {
      isLoading.value = false
    }
  }

  const createAsset = async (payload: AssetPayload) => {
    error.value = null
    try {
      const api = useApi()
      await api('/api/waqf-assets/', {
        method: 'POST',
        body: payload,
      })
      await fetchAssets()
      return true
    } catch (e: any) {
      error.value = e?.data?.message ?? e?.data?.detail ?? JSON.stringify(e?.data ?? {}) ?? 'Gagal menambah aset wakaf.'
      return false
    }
  }

  const updateAsset = async (id: number, payload: Partial<AssetPayload>) => {
    error.value = null
    try {
      const api = useApi()
      await api(`/api/waqf-assets/${id}/`, {
        method: 'PATCH',
        body: payload,
      })
      await fetchAssets()
      return true
    } catch (e: any) {
      error.value = e?.data?.message ?? e?.data?.detail ?? 'Gagal memperbarui aset wakaf.'
      return false
    }
  }

  const deleteAsset = async (id: number) => {
    error.value = null
    try {
      const api = useApi()
      await api(`/api/waqf-assets/${id}/`, { method: 'DELETE' })
      await fetchAssets()
      return true
    } catch (e: any) {
      error.value = e?.data?.message ?? e?.data?.detail ?? 'Gagal menghapus aset wakaf.'
      return false
    }
  }

  const formatCurrency = (value: number | string | null | undefined) => {
    if (value == null || value === '') return '-'
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(Number(value))
  }

  return {
    assets,
    asset,
    stats,
    isLoading,
    error,
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    fetchAssets,
    setPage,
    getAsset,
    createAsset,
    updateAsset,
    deleteAsset,
    formatCurrency,
  }
}
