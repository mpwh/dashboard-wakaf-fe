export const useApi = () => {
  const config = useRuntimeConfig()
  const csrftoken = useCookie('csrftoken')
  const apiBase = String(config.public.apiBase || '').replace(/\/$/, '')

  const fetchWithAuth = async <T>(request: string, options: any = {}) => {
    // Manually merge headers to avoid deep-merge infinite loops from 'defu'
    const headers = options.headers ? { ...options.headers } : {}
    
    if (csrftoken.value) {
      // @ts-ignore
      headers['X-CSRFToken'] = csrftoken.value
    }

    const mergedOptions = {
      credentials: 'include' as RequestCredentials,
      ...options,
      headers
    }

    const resolvedRequest = apiBase && /^https?:\/\//i.test(apiBase) && request.startsWith('/')
      ? `${apiBase}${request}`
      : request

    const response = await $fetch<any>(resolvedRequest, mergedOptions)

    // Backend often wraps payload as { success, message, data }.
    // For GET requests, unwrap to make list/detail composables consistent.
    const method = String((options?.method || 'GET')).toUpperCase()
    if (method === 'GET' && response && typeof response === 'object' && 'success' in response && 'data' in response) {
      return response.data as T
    }

    return response as T
  }

  return fetchWithAuth
}
