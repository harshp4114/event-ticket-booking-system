export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export class Api {
  /** Talks to the backend; sends the login token and turns { error } replies into ApiError. */
  constructor(token, onUnauthorized = () => {}) {
    this.token = token
    this.onUnauthorized = onUnauthorized
  }

  async request(path, { method = 'GET', body, query } = {}) {
    const url = query ? `/api${path}?${new URLSearchParams(query)}` : `/api${path}`
    const headers = { 'Content-Type': 'application/json' }
    if (this.token) headers.Authorization = `Bearer ${this.token}`

    const res = await fetch(url, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) })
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

  patch(path, body) {
    return this.request(path, { method: 'PATCH', body })
  }

  put(path, body) {
    return this.request(path, { method: 'PUT', body })
  }

  delete(path) {
    return this.request(path, { method: 'DELETE' })
  }
}
