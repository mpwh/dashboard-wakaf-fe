import type { RoleId } from '~/lib/rbac'

export default defineNuxtRouteMiddleware(async to => {
  const auth = useAuth()

  if (!auth.initialized.value) {
    await auth.initAuth()
  }

  const isPublicRoute = to.path === '/login'

  if (isPublicRoute && auth.isAuthenticated.value) {
    return navigateTo(auth.defaultRoute.value)
  }

  if (!isPublicRoute && !auth.isAuthenticated.value) {
    return navigateTo('/login')
  }

  // Check page-level role restriction (via definePageMeta → allowedRoles)
  const allowedRoles = to.meta.allowedRoles as RoleId[] | undefined
  if (!isPublicRoute && allowedRoles && !auth.canAccess(allowedRoles)) {
    return navigateTo('/unauthorized')
  }
})
