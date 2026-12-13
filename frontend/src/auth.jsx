import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { Api } from './api'

const AuthContext = createContext(null)
const storageKey = 'etb.session'

class Session {
  /** Login token plus what the app reads from it; role and expiry come from the jwt itself. */
  static load() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey))
      return saved && !Session.expired(saved.token) ? saved : null
    } catch {
      return null
    }
  }

  static claims(token) {
    // jwt payload is base64url json; signature is checked by the backend, not here
    const part = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(part))
  }

  static expired(token) {
    const { exp } = Session.claims(token)
    return exp !== undefined && exp * 1000 <= Date.now()
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(Session.load)

  const logout = useCallback(() => {
    localStorage.removeItem(storageKey)
    setSession(null)
  }, [])

  const api = useMemo(() => new Api(session?.token, logout), [session, logout])

  const login = useCallback(async (email, password) => {
    const { token, name } = await new Api().post('/auth/login', { email, password })
    // name and email kept for the header; the token only carries id and role
    const next = { token, name, email: email.trim().toLowerCase() }
    localStorage.setItem(storageKey, JSON.stringify(next))
    setSession(next)
  }, [])

  const register = useCallback(
    async (name, email, password) => {
      await new Api().post('/auth/register', { name, email, password })
      await login(email, password)
    },
    [login],
  )

  const value = useMemo(
    () => ({
      api,
      user: session && { name: session.name, email: session.email, role: Session.claims(session.token).role },
      isAdmin: session ? Session.claims(session.token).role === 'admin' : false,
      login,
      register,
      logout,
    }),
    [api, session, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  return useContext(AuthContext)
}
