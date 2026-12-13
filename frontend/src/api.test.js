import { afterEach, describe, expect, test, vi } from 'vitest'
import { Api, apiOrigin } from './api'

describe('apiOrigin', () => {
  test('uses VITE_API_URL when it is set, without a trailing slash', () => {
    expect(apiOrigin({ VITE_API_URL: 'https://tickets.onrender.com/' })).toBe('https://tickets.onrender.com')
  })

  test.each([{}, { VITE_API_URL: '' }, { VITE_API_URL: '   ' }])('falls back to the local backend for %o', (env) => {
    expect(apiOrigin(env)).toBe('http://localhost:3000')
  })
})

describe('Api', () => {
  afterEach(() => vi.unstubAllGlobals())

  test('sends requests to the chosen backend', async () => {
    const fetchMock = vi.fn(async () => ({ ok: true, status: 200, json: async () => [] }))
    vi.stubGlobal('fetch', fetchMock)

    await new Api(null, () => {}, 'https://tickets.onrender.com').get('/events/search', { name: 'jazz' })

    expect(fetchMock.mock.calls[0][0]).toBe('https://tickets.onrender.com/api/events/search?name=jazz')
  })

  test('says the server is unreachable instead of a raw network error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch') }))

    await expect(new Api(null, () => {}, 'https://tickets.onrender.com').get('/events')).rejects.toThrow("Can't reach the server")
  })
})
