export default defineEventHandler(async (event) => {
  const method = getMethod(event)
  const config = useRuntimeConfig()
  const apiBase = String(config.public.apiBase || 'http://127.0.0.1:8000').replace(/\/$/, '')
  const endpoint = `${apiBase}/api/wakifs/`

  try {
    if (method === 'GET') {
      return await $fetch(endpoint)
    }

    if (method === 'POST') {
      const body = await readBody(event)
      return await $fetch(endpoint, {
        method: 'POST',
        body,
      })
    }

    throw createError({ statusCode: 405, statusMessage: 'Method Not Allowed' })
  } catch (error: any) {
    throw createError({
      statusCode: error?.statusCode || error?.response?.status || 500,
      statusMessage: error?.statusMessage || 'Failed to proxy wakif request',
      data: error?.data,
    })
  }
})
