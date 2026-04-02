// ── Types ─────────────────────────────────────────────────────────────────────

export type FinancialReportItem = {
  id: number
  productive_business_id?: number
  productive_business: number
  productive_business_name?: string
  report_type: 'monthly' | 'quarterly' | 'annual' | 'other'
  period_start: string
  period_end: string
  revenue: string
  expense: string
  maintenance_reserve_amount: string
  net_profit: string
  distributable_profit: string
  notes: string | null
  created_at: string
  updated_at: string
}

export type DistributionBatchItem = {
  id: number
  productive_business_id?: number
  productive_business: number
  productive_business_name?: string
  financial_report_id: number | null
  distributed_on: string
  total_amount: string
  status: 'draft' | 'approved' | 'distributed' | 'cancelled'
  notes: string | null
  created_at: string
  updated_at: string
}

export type BenefitDistributionItem = {
  id: number
  distribution_batch_id?: number | null
  distribution_batch: number | null
  allocation_rule_id?: number | null
  mauquf_alaih_id?: number | null
  mauquf_alaih: number | null
  mauquf_alaih_name?: string | null
  waqf_asset_id?: number | null
  productive_business_id?: number | null
  productive_business: number | null
  productive_business_name?: string | null
  financial_report_id?: number | null
  financial_report: number | null
  source_type: 'asset_direct' | 'business_result' | 'financial_report' | 'manual'
  status: 'draft' | 'approved' | 'distributed' | 'cancelled'
  distributed_on: string
  amount: string
  notes: string | null
  created_at: string
  updated_at: string
}

export type ProfitAllocationDecisionItem = {
  id: number
  financial_report_id: number
  financial_report_summary?: {
    id: number
    productive_business_name: string
    period_start: string
    period_end: string
  }
  net_profit_amount: string
  allocated_to_reserve: string
  allocated_to_distribution: string
  decision_reason: string | null
  approved_by_id: number | null
  approved_at: string | null
  created_at: string
  updated_at: string
}

export type FundLedgerItem = {
  id: number
  productive_business_id?: number
  productive_business: number
  productive_business_name?: string
  fund_type: 'principal' | 'operational' | 'maintenance_reserve' | 'benefit_pool'
  entry_type: 'debit' | 'credit'
  amount: string
  entry_date: string
  reference_type: string | null
  reference_id: number | null
  notes: string | null
  created_at: string
  updated_at: string
}

export type AuditLogItem = {
  id: number
  productive_business: number
  productive_business_name?: string
  actor: number | null
  actor_name?: string | null
  action: string
  object_type: string | null
  object_id: number | null
  description: string | null
  logged_at: string
  created_at: string
}

export type ProductiveWaqfSummary = {
  total_businesses: number
  active_businesses: number
  total_capital: string
  total_revenue_ytd: string
  total_distributed_ytd: string
}

// ── Helper: build paginated composable ───────────────────────────────────────

function buildCrudComposable<T, P = Partial<T>>(endpoint: string, stateKey: string) {
  return () => {
    const items       = useState<T[]>(`${stateKey}.items`, () => [])
    const isLoading   = useState<boolean>(`${stateKey}.loading`, () => false)
    const error       = useState<string | null>(`${stateKey}.error`, () => null)
    const currentPage = useState<number>(`${stateKey}.page`, () => 1)
    const totalPages  = useState<number>(`${stateKey}.totalPages`, () => 1)
    const totalItems  = useState<number>(`${stateKey}.totalItems`, () => 0)
    const pageSize    = ref(10)

    const fetch = async (params?: Record<string, string | number>) => {
      isLoading.value = true
      error.value = null
      try {
        const api = useApi()
        const queryParams = {
          page: currentPage.value,
          page_size: pageSize.value,
          ...params
        }
        const query = '?' + new URLSearchParams(queryParams as any).toString()
        const res = await api<any>(`${endpoint}${query}`)
        
        // Handle DRF paginated response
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
        error.value = e?.data?.message ?? e?.message ?? `Gagal memuat ${stateKey}.`
        items.value = []
      } finally {
        isLoading.value = false
      }
    }

    const setPage = async (page: number, params?: Record<string, string | number>) => {
      currentPage.value = page
      await fetch(params)
    }

    const getById = async (id: number): Promise<T | null> => {
      try {
        const api = useApi()
        const res = await api<any>(`${endpoint}${id}/`)
        return res?.data ?? res
      } catch (e: any) {
        error.value = e?.data?.message ?? 'Gagal memuat detail.'
        return null
      }
    }

    const create = async (payload: P) => {
      error.value = null
      try {
        const api = useApi()
        await api(endpoint, { method: 'POST', body: payload })
        await fetch()
        return true
      } catch (e: any) {
        error.value = e?.data?.message ?? JSON.stringify(e?.data ?? {}) ?? 'Gagal membuat data.'
        return false
      }
    }

    const update = async (id: number, payload: Partial<P>) => {
      error.value = null
      try {
        const api = useApi()
        await api(`${endpoint}${id}/`, { method: 'PATCH', body: payload })
        await fetch()
        return true
      } catch (e: any) {
        error.value = e?.data?.message ?? 'Gagal memperbarui data.'
        return false
      }
    }

    const remove = async (id: number) => {
      error.value = null
      try {
        const api = useApi()
        await api(`${endpoint}${id}/`, { method: 'DELETE' })
        await fetch()
        return true
      } catch (e: any) {
        error.value = e?.data?.message ?? 'Gagal menghapus data.'
        return false
      }
    }

    return { 
      items, isLoading, error, fetch, getById, create, update, remove,
      currentPage, totalPages, totalItems, pageSize, setPage
    }
  }
}

// ── Exported Composables ──────────────────────────────────────────────────────

export const useFinancialReports    = buildCrudComposable<FinancialReportItem>('/api/financial-reports/', 'financial_reports')
export const useDistributionBatches = buildCrudComposable<DistributionBatchItem>('/api/distribution-batches/', 'distribution_batches')
export const useBenefitDistributions= buildCrudComposable<BenefitDistributionItem>('/api/benefit-distributions/', 'benefit_distributions')
export const useProfitAllocations   = buildCrudComposable<ProfitAllocationDecisionItem>('/api/profit-allocation-decisions/', 'profit_allocations')
export const useFundLedgers         = buildCrudComposable<FundLedgerItem>('/api/productive-fund-ledgers/', 'fund_ledgers')
export const useAuditLogs           = buildCrudComposable<AuditLogItem>('/api/productive-audit-logs/', 'audit_logs')

// ── Dashboard Summary ─────────────────────────────────────────────────────────

export const useProductiveWaqfDashboard = () => {
  const productiveSummary = useState<ProductiveWaqfSummary | null>('pw_dashboard.summary', () => null)
  const isLoading = useState<boolean>('pw_dashboard.loading', () => false)
  const error = useState<string | null>('pw_dashboard.error', () => null)

  const fetchProductiveSummary = async () => {
    isLoading.value = true
    error.value = null
    try {
      const api = useApi()
      const res = await api<any>('/api/dashboard/productive-waqf-summary/')
      productiveSummary.value = res?.data ?? res
    } catch (e: any) {
      error.value = e?.data?.message ?? 'Gagal memuat ringkasan.'
    } finally {
      isLoading.value = false
    }
  }

  const fetchBusinessSummary = async (businessId: number) => {
    try {
      const api = useApi()
      const res = await api<any>(`/api/productive-businesses/${businessId}/summary/`)
      return res?.data ?? res
    } catch {
      return null
    }
  }

  return { productiveSummary, isLoading, error, fetchProductiveSummary, fetchBusinessSummary }
}
