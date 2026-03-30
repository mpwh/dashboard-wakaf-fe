export default defineEventHandler(async (event) => {
  const method = getMethod(event)
  const config = useRuntimeConfig()
  const id = getRouterParam(event, 'id')

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: 'Missing wakif id' })
  }

  const apiBase = String(config.public.apiBase || 'http://127.0.0.1:8000').replace(/\/$/, '')
  const endpoint = `${apiBase}/api/wakifs/${id}/`

  try {
    if (method === 'GET') {
      return await $fetch(endpoint)
    }

    if (method === 'PATCH') {
      const body = await readBody(event)
      return await $fetch(endpoint, {
        method: 'PATCH',
        body,
      })
    }

    if (method === 'DELETE') {
      return await $fetch(endpoint, {
        method: 'DELETE',
      })
    }

    throw createError({ statusCode: 405, statusMessage: 'Method Not Allowed' })
  } catch (error: any) {
    throw createError({
      statusCode: error?.statusCode || error?.response?.status || 500,
      statusMessage: error?.statusMessage || 'Failed to proxy wakif detail request',
      data: error?.data,
    })
  }
})
