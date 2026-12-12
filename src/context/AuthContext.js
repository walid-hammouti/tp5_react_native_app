import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { onUnauthorized, setAuthToken } from '../api/client'
import { loginUser, registerUser } from '../api/services'
import { storageGet, storageRemove, storageSet } from '../lib/storage'

// Mobile equivalent of the web Redux auth slice
// (tp4 frontend/src/features/auth/authSlice.js): same persisted shape
// { token, user } under the AsyncStorage key `auth`, same actions.
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null)
  const [user, setUser] = useState(null)
  const [hydrated, setHydrated] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  // Set when the API answers 401 to a protected request: the session is gone
  // and the root layout redirects to Login with this notice.
  const [sessionNotice, setSessionNotice] = useState(null)
  const tokenRef = useRef(null)

  // Restore the saved session on launch (like the web slice reading localStorage).
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const saved = await storageGet('auth')
      if (!cancelled) {
        if (saved?.token && saved?.user) {
          tokenRef.current = saved.token
          setAuthToken(saved.token)
          setToken(saved.token)
          setUser(saved.user)
        }
        setHydrated(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const logout = useCallback(async () => {
    tokenRef.current = null
    setAuthToken(null)
    setToken(null)
    setUser(null)
    setError('')
    await storageRemove('auth')
  }, [])

  // Session expiry: registered once with the Axios client (see api/client.js).
  useEffect(() => {
    onUnauthorized(() => {
      tokenRef.current = null
      setToken(null)
      setUser(null)
      setError('')
      setSessionNotice('Your session expired. Please sign in again to continue.')
    })
  }, [])

  const persistSession = useCallback(async ({ token: nextToken, user: nextUser }) => {
    tokenRef.current = nextToken
    setAuthToken(nextToken)
    await storageSet('auth', { token: nextToken, user: nextUser })
    setToken(nextToken)
    setUser(nextUser)
    setSessionNotice(null)
  }, [])

  const login = useCallback(
    async (form) => {
      setLoading(true)
      setError('')
      try {
        const payload = await loginUser(form) // { token, user }
        await persistSession(payload)
        return payload
      } catch (err) {
        setError(err.message)
        throw err
      } finally {
        setLoading(false)
      }
    },
    [persistSession]
  )

  const register = useCallback(async (form) => {
    setLoading(true)
    setError('')
    try {
      // The backend returns the created user only (no token), exactly like
      // the web app: the user must sign in right after registering.
      return await registerUser(form)
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const clearAuthError = useCallback(() => setError(''), [])
  const clearSessionNotice = useCallback(() => setSessionNotice(null), [])
  const isAuthenticated = Boolean(token && user)

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        hydrated,
        loading,
        error,
        sessionNotice,
        isAuthenticated,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        clearAuthError,
        clearSessionNotice,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
