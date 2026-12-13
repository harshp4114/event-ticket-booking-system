export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// hosted backend from VITE_API_URL when set, else the local one
export function apiOrigin(env) {
  const url = env.VITE_API_URL?.trim()
  return url ? url.replace(/\/$/, '') : 'http://localhost:3000'
}

export class Api {
  /** Talks to the backend; sends the login token and turns { error } replies into ApiError. */
  constructor(token, onUnauthorized = () => {}, origin = apiOrigin(import.meta.env)) {
    this.token = token
    this.onUnauthorized = onUnauthorized
    this.origin = origin
  }

  async request(path, { method = 'GET', body, query } = {}) {
    const base = `${this.origin}/api${path}`
    const url = query ? `${base}?${new URLSearchParams(query)}` : base
    const headers = { 'Content-Type': 'application/json' }
    if (this.token) headers.Authorization = `Bearer ${this.token}`

    let res
    try {
      res = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
    } catch {
      // offline, server down or asleep, or blocked by cors: no reply at all
      throw new ApiError(0, "Can't reach the server. Check your connection and try again.")
    }
    // 201 and 204 can come back empty
    const data = await res.json().catch(() => null)

    // token expired or forged: drop the login, except on the login call itself
    if (res.status === 401 && this.token) this.onUnauthorized()
    if (!res.ok) throw new ApiError(res.status, data?.error ?? `Something went wrong (${res.status})`)
    return data
  }

  get(path, query) {
    return this.request(path, { query })
  }

  post(path, body) {
    return this.request(path, { method: 'POST', body })
  }

  put(path, body) {
    return this.request(path, { method: 'PUT', body })
  }

  delete(path) {
    return this.request(path, { method: 'DELETE' })
  }
}
