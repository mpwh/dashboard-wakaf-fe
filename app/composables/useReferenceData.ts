type OptionItem = {
  id?: number
  value?: string | number
  label?: string
  name?: string
  code?: string
  description?: string | null
  [key: string]: any
}

const normalizeResponseList = (response: any): OptionItem[] => {
  const data = response?.data ?? response
  if (Array.isArray(data)) return data
  if (Array.isArray(response?.results)) return response.results
  return []
}

export const useReferenceData = () => {
  const api = useApi()

  const choices = useState<Record<string, any> | null>('reference_data.choices', () => null)
  const assetCategories = useState<OptionItem[]>('reference_data.asset_categories', () => [])
  const assetTypes = useState<OptionItem[]>('reference_data.asset_types', () => [])
  const assetItems = useState<OptionItem[]>('reference_data.asset_items', () => [])
  const wakifs = useState<OptionItem[]>('reference_data.wakifs', () => [])
  const nazhirs = useState<OptionItem[]>('reference_data.nazhirs', () => [])
  const mauqufAlaih = useState<OptionItem[]>('reference_data.mauquf_alaih', () => [])
  const productiveBusinesses = useState<OptionItem[]>('reference_data.productive_businesses', () => [])
  const financialReports = useState<OptionItem[]>('reference_data.financial_reports', () => [])
  const distributionBatches = useState<OptionItem[]>('reference_data.distribution_batches', () => [])

  const loadChoices = async () => {
    const response = await api<any>('/api/meta/choices/')
    choices.value = response?.data ?? response
    return choices.value
  }

  const loadAssetCategories = async () => {
    const response = await api<any>('/api/master/asset-categories/')
    assetCategories.value = normalizeResponseList(response)
    return assetCategories.value
  }

  const loadAssetTypes = async (categoryId?: number) => {
    const query = categoryId ? `?category_id=${categoryId}` : ''
    const response = await api<any>(`/api/master/asset-types/${query}`)
    assetTypes.value = normalizeResponseList(response)
    return assetTypes.value
  }

  const loadAssetItems = async (assetTypeId?: number) => {
    const query = assetTypeId ? `?asset_type_id=${assetTypeId}` : ''
    const response = await api<any>(`/api/master/asset-items/${query}`)
    assetItems.value = normalizeResponseList(response)
    return assetItems.value
  }

  const loadWakifs = async () => {
    const response = await api<any>('/api/wakifs/')
    wakifs.value = normalizeResponseList(response)
    return wakifs.value
  }

  const loadNazhirs = async () => {
    const response = await api<any>('/api/nazhirs/')
    nazhirs.value = normalizeResponseList(response)
    return nazhirs.value
  }

  const loadMauqufAlaih = async () => {
    const response = await api<any>('/api/mauquf-alaih/')
    mauqufAlaih.value = normalizeResponseList(response)
    return mauqufAlaih.value
  }

  const loadProductiveBusinesses = async () => {
    const response = await api<any>('/api/productive-businesses/')
    productiveBusinesses.value = normalizeResponseList(response)
    return productiveBusinesses.value
  }

  const loadFinancialReports = async () => {
    const response = await api<any>('/api/financial-reports/')
    financialReports.value = normalizeResponseList(response)
    return financialReports.value
  }

  const loadDistributionBatches = async () => {
    const response = await api<any>('/api/distribution-batches/')
    distributionBatches.value = normalizeResponseList(response)
    return distributionBatches.value
  }

  return {
    choices,
    assetCategories,
    assetTypes,
    assetItems,
    wakifs,
    nazhirs,
    mauqufAlaih,
    productiveBusinesses,
    financialReports,
    distributionBatches,
    loadChoices,
    loadAssetCategories,
    loadAssetTypes,
    loadAssetItems,
    loadWakifs,
    loadNazhirs,
    loadMauqufAlaih,
    loadProductiveBusinesses,
    loadFinancialReports,
    loadDistributionBatches,
  }
}
