import axios from 'axios'
import { API_BASE_URL } from '../config'
import { storageRemove } from '../lib/storage'

// Mobile port of tp4 frontend/src/api/client.js:
//  - same Axios instance + base URL idea (Expo env var instead of Vite's)
//  - JWT is kept in memory for the interceptors and persisted by AuthContext
//    in AsyncStorage under the same `auth` key/shape as the web app.
//  - a 401 on a *protected* request means the session expired: the stored
//    auth is cleared and the registered handler asks the UI to send the
//    user back to Login. A 401 from login itself (wrong password) is NOT
//    treated as an expired session — it is shown as a form error instead.
let authToken = null
let unauthorizedHandler = null

export function setAuthToken(token) {
  authToken = token || null
}

export function getAuthToken() {
  return authToken
}

export function onUnauthorized(handler) {
  unauthorizedHandler = handler
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  // Render's free tier sleeps when idle; the first request after waking
  // can take 30-60s, so don't time out too aggressively.
  timeout: 60000,
})

api.interceptors.request.use((config) => {
  if (authToken) config.headers.Authorization = `Bearer ${authToken}`
  return config
})

const AUTH_ENDPOINTS = ['/auth/login', '/auth/register', '/auth/oauth']

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const url = error.config?.url || ''
    const isAuthEndpoint = AUTH_ENDPOINTS.some((path) => url.includes(path))
    if (error.response?.status === 401 && authToken && !isAuthEndpoint) {
      setAuthToken(null)
      await storageRemove('auth')
      if (unauthorizedHandler) unauthorizedHandler()
    }
    return Promise.reject(error)
  }
)

/** Normalises any Axios/API error into one user-readable message. */
export function apiError(error) {
  const data = error?.response?.data
  if (data?.message) {
    // Validation failures carry a field-level `errors` array
    // ({success:false, message:'Invalid ... data.', errors:[...]}).
    if (Array.isArray(data.errors) && data.errors.length) {
      return `${data.message} ${data.errors.join(', ')}.`
    }
    return data.message
  }
  if (!error?.response) {
    return 'Could not reach the server. Check your connection (and that the backend is running), then try again.'
  }
  return error.message || 'A network error occurred. Please try again.'
}

export default api
