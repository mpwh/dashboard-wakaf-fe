import { defineEventHandler, getRequestHeader, getCookie, getRequestURL } from 'h3'

// In-memory store for Django session cookies keyed by browser session
// In production, use a proper session store (Redis, etc.)
const sessionStore = new Map<string, string>()

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const requestURL = getRequestURL(event)
  const targetPath = `${requestURL.pathname}${requestURL.search || ''}`
  const backendBaseURL = String(config.backendBaseURL || config.public.apiBase || 'https://api-dashboard-wakaf.kareemstudio.dev').replace(/\/$/, '')
  const targetUrl = `${backendBaseURL}${targetPath}`

  // Get the browser's cookies (forwarded by the browser to localhost:3000)
  const browserCookie = getRequestHeader(event, 'cookie') || ''
  
  // Extract the nuxt_session_id from browser cookies (our session key)
  const nuxtSessionId = getCookie(event, 'nuxt_sid') || ''
  
  // Retrieve stored Django session cookies for this browser session
  const storedDjangoCookies = nuxtSessionId ? (sessionStore.get(nuxtSessionId) || '') : ''
  
  // Merge browser cookies with stored Django session cookies
  // The stored Django cookies (sessionid, csrftoken) take priority
  let finalCookieHeader = browserCookie
  if (storedDjangoCookies) {
    // Parse existing cookies into a map
    const cookieMap = new Map<string, string>()
    for (const c of browserCookie.split(';').map(s => s.trim()).filter(Boolean)) {
      const [k, ...v] = c.split('=')
      if (!k) continue
      cookieMap.set(k, v.join('='))
    }
    // Override with stored Django cookies
    for (const c of storedDjangoCookies.split(';').map(s => s.trim()).filter(Boolean)) {
      const [k, ...v] = c.split('=')
      if (!k) continue
      cookieMap.set(k, v.join('='))
    }
    finalCookieHeader = Array.from(cookieMap.entries()).map(([k, v]) => `${k}=${v}`).join('; ')
  }

  // Use raw fetch to get full control over response headers
  const method = event.node.req.method || 'GET'
  const contentType = getRequestHeader(event, 'content-type')
  
  const fetchOptions: any = {
    method,
    headers: {
      'cookie': finalCookieHeader,
    },
    redirect: 'manual',
  }

  const accept = getRequestHeader(event, 'accept')
  if (accept) {
    fetchOptions.headers['accept'] = accept
  }

  if (contentType) {
    fetchOptions.headers['content-type'] = contentType
  }

  // Forward X-CSRFToken if present
  const csrfToken = getRequestHeader(event, 'x-csrftoken')
  if (csrfToken) {
    fetchOptions.headers['x-csrftoken'] = csrfToken
  }

  // Read body for non-GET requests
  if (method !== 'GET' && method !== 'HEAD') {
    try {
      const body = await readRawBody(event)
      if (body) {
        fetchOptions.body = body
      }
    } catch (e) {
      // no body
    }
  }

  const response = await fetch(targetUrl, fetchOptions)
  
  // Capture Set-Cookie from Django response and store server-side
  const setCookieHeaders = response.headers.getSetCookie?.() || []
  
  if (setCookieHeaders.length > 0) {
    // Parse out cookie key=value pairs from Set-Cookie headers
    const djangoCookies: string[] = []
    for (const sc of setCookieHeaders) {
      const match = sc.match(/^(\w+)=([^;]+)/)
      if (match) {
        djangoCookies.push(`${match[1]}=${match[2]}`)
      }
    }
    
    if (djangoCookies.length > 0) {
      // Create or update session
      let sid = nuxtSessionId
      if (!sid) {
        sid = `ns_${Date.now()}_${Math.random().toString(36).slice(2)}`
        // Set a cookie on the browser to track this session
        event.node.res.setHeader('Set-Cookie', [
          `nuxt_sid=${sid}; Path=/; HttpOnly; SameSite=Lax`,
          // Also forward csrftoken to browser so useApi can read it
          ...setCookieHeaders.filter(sc => sc.startsWith('csrftoken=')).map(sc => {
            // Strip HttpOnly so browser JS can read csrftoken
            return sc.replace(/;\s*HttpOnly/gi, '')
          })
        ])
      } else {
        // Forward csrftoken updates to browser
        const csrfCookies = setCookieHeaders.filter(sc => sc.startsWith('csrftoken='))
        if (csrfCookies.length > 0) {
          event.node.res.setHeader('Set-Cookie', csrfCookies.map(sc => sc.replace(/;\s*HttpOnly/gi, '')))
        }
      }
      
      // Store Django cookies server-side
      const existing = sessionStore.get(sid) || ''
      const existingMap = new Map<string, string>()
      for (const c of existing.split(';').map(s => s.trim()).filter(Boolean)) {
        const [k, ...v] = c.split('=')
        if (!k) continue
        existingMap.set(k, v.join('='))
      }
      for (const dc of djangoCookies) {
        const [k, ...v] = dc.split('=')
        if (!k) continue
        existingMap.set(k, v.join('='))
      }
      sessionStore.set(sid, Array.from(existingMap.entries()).map(([k, v]) => `${k}=${v}`).join('; '))
    }
  }

  // Forward response body and status
  const responseContentType = response.headers.get('content-type') || 'application/json'
  event.node.res.statusCode = response.status
  event.node.res.setHeader('Content-Type', responseContentType)

  if (responseContentType.includes('application/json')) {
    return await response.json()
  }

  return await response.text()
})
