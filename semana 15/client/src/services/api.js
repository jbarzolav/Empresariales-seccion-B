import axios from 'axios'

const ACCESS_TOKEN_KEY = 'estudio-norte-access'
const REFRESH_TOKEN_KEY = 'estudio-norte-refresh'

export const authTokens = {
  access() { return localStorage.getItem(ACCESS_TOKEN_KEY) },
  refresh() { return localStorage.getItem(REFRESH_TOKEN_KEY) },
  save({ access, refresh }) {
    if (!access || !refresh) throw new Error('La API no devolvió el par de tokens esperado.')
    localStorage.setItem(ACCESS_TOKEN_KEY, access)
    localStorage.setItem(REFRESH_TOKEN_KEY, refresh)
  },
  updateAccess(access) { localStorage.setItem(ACCESS_TOKEN_KEY, access) },
  updateRefresh(refresh) { localStorage.setItem(REFRESH_TOKEN_KEY, refresh) },
  clear() {
    localStorage.removeItem(ACCESS_TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
  },
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api/',
  timeout: 10000,
})

api.interceptors.request.use((config) => {
  const access = authTokens.access()
  if (access) config.headers.Authorization = `Bearer ${access}`
  return config
})

const refreshClient = axios.create({
  baseURL: api.defaults.baseURL,
  timeout: api.defaults.timeout,
})
let refreshRequest = null

function expireSession() {
  authTokens.clear()
  if (typeof window === 'undefined') return
  window.dispatchEvent(new Event('auth:expired'))
  if (window.location.hash !== '#/login') window.location.hash = '#/login'
}

async function refreshAccessToken() {
  if (!refreshRequest) {
    const refresh = authTokens.refresh()
    if (!refresh) throw new Error('No hay token de refresco disponible.')
    refreshRequest = refreshClient.post('auth/token/refresh/', { refresh })
      .then(({ data }) => {
        if (!data.access) throw new Error('La API no devolvió un token de acceso nuevo.')
        authTokens.updateAccess(data.access)
        if (data.refresh) authTokens.updateRefresh(data.refresh)
        return data.access
      })
      .finally(() => { refreshRequest = null })
  }
  return refreshRequest
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)
    const original = error.config
    const url = original?.url || ''
    const isTokenRequest = /auth\/token\/(?:refresh\/)?$/.test(url)
    if (error.response?.status !== 401 || !original || original._authRetry || isTokenRequest) {
      return Promise.reject(error)
    }
    original._authRetry = true
    if (!authTokens.refresh()) {
      expireSession()
      return Promise.reject(error)
    }
    try {
      const access = await refreshAccessToken()
      original.headers = original.headers || {}
      original.headers.Authorization = `Bearer ${access}`
      return api(original)
    } catch (refreshError) {
      expireSession()
      return Promise.reject(refreshError)
    }
  },
)

export async function listExams({ signal, page = 1 } = {}) {
  const { data } = await api.get('exams/', { signal, params: { page } })
  return Array.isArray(data) ? { results: data, count: data.length, next: null, previous: null } : data
}

export async function createExam(exam) { const { data } = await api.post('exams/', exam); return data }
export async function deleteExam(id) { await api.delete(`exams/${id}/`) }
export function getApiError(error) {
  if (!error.response) return 'No se pudo conectar con la API. Verifica que Django esté encendido.'
  const body = error.response.data
  if (typeof body === 'string') return body
  if (body?.stock) return Array.isArray(body.stock) ? body.stock.join(' ') : body.stock
  if (body?.detail) return typeof body.detail === 'string' ? body.detail : JSON.stringify(body.detail)
  return Object.entries(body).map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(' ') : messages}`).join(' · ') || `La API respondió con el estado ${error.response.status}.`
}
