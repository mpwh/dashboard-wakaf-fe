import type { ActiveRoleScope } from '~/lib/rbac'
import {
  canViewAllBranches,
  canManage,
  canApprove,
} from '~/lib/rbac'

/**
 * useScope – a lightweight composable consumed by every page/component
 * that needs to adapt its content or controls based on the active scope.
 *
 * Usage:
 *   const { isOrgLevel, canEdit, dataFilter, scopeLabel } = useScope()
 */
export const useScope = () => {
  const auth = useAuth()

  const scope = computed<ActiveRoleScope | null>(() => auth.activeScope.value)

  // ── Level helpers ───────────────────────────────────────────────────────────
  const isSystemLevel = computed(() => scope.value?.level === 'system')
  const isOrgLevel = computed(() => scope.value?.level === 'org')
  const isBranchLevel = computed(() => scope.value?.level === 'branch')

  /** True if user sees aggregate data across branches (system or org level) */
  const isAggregatedView = computed(() => canViewAllBranches(scope.value))

  // ── Permission helpers ──────────────────────────────────────────────────────
  /** Can create and edit records */
  const canEdit = computed(() => canManage(scope.value))
  /** Can delete records (admin only) */
  const canDelete = computed(() => scope.value?.role === 'super_admin' || scope.value?.role === 'admin')
  /** Can approve/validate records (nazhir + admin + super_admin) */
  const canReview = computed(() => canApprove(scope.value))
  /** Is this user a pure reviewer (nazhir only, no edit rights)? */
  const isReviewOnly = computed(() => scope.value?.role === 'nazhir')
  /** Can submit waqf contributions */
  const canSubmitWaqf = computed(() => scope.value?.role === 'wakif')
  /** Is beneficiary (read-only, just sees their entitlement) */
  const isBeneficiary = computed(() => scope.value?.role === 'mauquf_alaih')

  // ── Data filter ─────────────────────────────────────────────────────────────
  /**
   * Use this when calling API endpoints to filter by scope.
   * - Org/System level: { branch_id: null } → returns all branches
   * - Branch level: { branch_id: 'BRC-XXX' } → filtered to one branch
   */
  const dataFilter = computed<{ branch_id: string | null; org_id: string | null }>(() => ({
    branch_id: isBranchLevel.value ? (scope.value?.branchId ?? null) : null,
    org_id: scope.value?.orgId ?? null,
  }))

  // ── Display helpers ─────────────────────────────────────────────────────────

  /** Human-readable label for the current scope context */
  const scopeContextLabel = computed(() => {
    if (!scope.value) return 'Tidak ada scope'
    if (scope.value.level === 'system') return 'Semua Organisasi'
    if (scope.value.level === 'org') return `Semua Cabang – ${scope.value.orgName ?? 'Organisasi'}`
    return scope.value.branchName ?? 'Cabang'
  })

  return {
    scope,
    isSystemLevel,
    isOrgLevel,
    isBranchLevel,
    isAggregatedView,
    canEdit,
    canDelete,
    canReview,
    isReviewOnly,
    canSubmitWaqf,
    isBeneficiary,
    dataFilter,
    scopeContextLabel,
  }
}
