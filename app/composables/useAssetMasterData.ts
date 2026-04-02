type QueryValue = string | number | null | undefined

export type AssetCategoryItem = {
  id: number
  name: string
  description?: string | null
}

export type AssetTypeItem = {
  id: number
  name: string
  description?: string | null
  category?: AssetCategoryItem
  category_id?: number
  asset_items?: AssetItemRecord[]
}

export type AssetItemRecord = {
  id: number
  name: string
  description?: string | null
  asset_type?: AssetTypeItem
  asset_type_id?: number
}

type PaginatedResult<T> = {
  results: T[]
  count: number
}

const isPaginatedResult = <T>(value: any): value is PaginatedResult<T> => {
  return Boolean(value && Array.isArray(value.results))
}

const normalizeList = <T>(response: any): T[] => {
  const data = response?.data ?? response
  if (Array.isArray(data)) return data
  if (Array.isArray(response?.results)) return response.results
  return []
}

const extractError = (error: any, fallback: string) => {
  return (
    error?.data?.message ??
    error?.data?.detail ??
    (typeof error?.data === 'string' ? error.data : null) ??
    error?.message ??
    fallback
  )
}

function buildMasterCrudComposable<TItem, TPayload extends Record<string, any>>(
  endpoint: string,
  stateKey: string,
  fallbackErrorPrefix: string,
  afterWrite?: () => Promise<void>,
) {
  return () => {
    const items = useState<TItem[]>(`${stateKey}.items`, () => [])
    const current = useState<TItem | null>(`${stateKey}.current`, () => null)
    const isLoading = useState<boolean>(`${stateKey}.loading`, () => false)
    const error = useState<string | null>(`${stateKey}.error`, () => null)
    const currentPage = useState<number>(`${stateKey}.page`, () => 1)
    const totalPages = useState<number>(`${stateKey}.total_pages`, () => 1)
    const totalItems = useState<number>(`${stateKey}.total_items`, () => 0)
    const pageSize = useState<number>(`${stateKey}.page_size`, () => 10)

    const fetchItems = async (params?: Record<string, QueryValue>) => {
      isLoading.value = true
      error.value = null

      try {
        const api = useApi()
        const queryParams: Record<string, QueryValue> = {
          page: currentPage.value,
          page_size: pageSize.value,
          ...params,
        }

        Object.keys(queryParams).forEach((key) => {
          if (queryParams[key] == null || queryParams[key] === '') {
            delete queryParams[key]
          }
        })

        const query = `?${new URLSearchParams(queryParams as Record<string, string>).toString()}`
        const response = await api<any>(`${endpoint}${query}`)
        const data = response?.data ?? response

        if (isPaginatedResult<TItem>(data)) {
          items.value = data.results
          totalItems.value = data.count || data.results.length
          totalPages.value = Math.max(1, Math.ceil(totalItems.value / pageSize.value))
          return
        }

        const list = normalizeList<TItem>(response)
        items.value = list
        totalItems.value = list.length
        totalPages.value = 1
      } catch (e: any) {
        items.value = []
        totalItems.value = 0
        totalPages.value = 1
        error.value = extractError(e, `${fallbackErrorPrefix} memuat data.`)
      } finally {
        isLoading.value = false
      }
    }

    const setPage = async (page: number, params?: Record<string, QueryValue>) => {
      currentPage.value = page
      await fetchItems(params)
    }

    const getById = async (id: number): Promise<TItem | null> => {
      isLoading.value = true
      error.value = null

      try {
        const api = useApi()
        const response = await api<any>(`${endpoint}${id}/`)
        current.value = (response?.data ?? response) as TItem
        return current.value
      } catch (e: any) {
        current.value = null
        error.value = extractError(e, `${fallbackErrorPrefix} memuat detail.`)
        return null
      } finally {
        isLoading.value = false
      }
    }

    const createItem = async (payload: TPayload, params?: Record<string, QueryValue>) => {
      error.value = null

      try {
        const api = useApi()
        await api(endpoint, {
          method: 'POST',
          body: payload,
        })
        await fetchItems(params)
        if (afterWrite) await afterWrite()
        return true
      } catch (e: any) {
        error.value = extractError(e, `${fallbackErrorPrefix} menambah data.`)
        return false
      }
    }

    const updateItem = async (
      id: number,
      payload: Partial<TPayload>,
      params?: Record<string, QueryValue>,
    ) => {
      error.value = null

      try {
        const api = useApi()
        await api(`${endpoint}${id}/`, {
          method: 'PATCH',
          body: payload,
        })
        await fetchItems(params)
        if (afterWrite) await afterWrite()
        return true
      } catch (e: any) {
        error.value = extractError(e, `${fallbackErrorPrefix} memperbarui data.`)
        return false
      }
    }

    const deleteItem = async (id: number, params?: Record<string, QueryValue>) => {
      error.value = null

      try {
        const api = useApi()
        await api(`${endpoint}${id}/`, {
          method: 'DELETE',
        })
        await fetchItems(params)
        if (afterWrite) await afterWrite()
        return true
      } catch (e: any) {
        error.value = extractError(e, `${fallbackErrorPrefix} menghapus data.`)
        return false
      }
    }

    return {
      items,
      current,
      isLoading,
      error,
      currentPage,
      totalPages,
      totalItems,
      pageSize,
      fetchItems,
      setPage,
      getById,
      createItem,
      updateItem,
      deleteItem,
    }
  }
}

const refreshAssetCategoriesRef = async () => {
  const { loadAssetCategories } = useReferenceData()
  await loadAssetCategories()
}

const refreshAssetTypesRef = async () => {
  const { loadAssetTypes } = useReferenceData()
  await loadAssetTypes()
}

const refreshAssetItemsRef = async () => {
  const { loadAssetItems } = useReferenceData()
  await loadAssetItems()
}

export const useAssetCategories = buildMasterCrudComposable<
  AssetCategoryItem,
  { name: string; description?: string | null }
>('/api/master/asset-categories/', 'master_asset_categories', 'Gagal', refreshAssetCategoriesRef)

export const useAssetTypes = buildMasterCrudComposable<
  AssetTypeItem,
  { category_id: number; name: string; description?: string | null }
>('/api/master/asset-types/', 'master_asset_types', 'Gagal', refreshAssetTypesRef)

export const useAssetItems = buildMasterCrudComposable<
  AssetItemRecord,
  { asset_type_id: number; name: string; description?: string | null }
>('/api/master/asset-items/', 'master_asset_items', 'Gagal', refreshAssetItemsRef)