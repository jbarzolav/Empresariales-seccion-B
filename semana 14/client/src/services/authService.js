import { api } from './api'

const TOKEN_KEY = 'estudio-norte-token'

function saveSession({ user, token }) {
  localStorage.setItem(TOKEN_KEY, token)
  return user
}

export const authService = {
  async csrf() { const { data } = await api.get('auth/csrf/'); return data.csrfToken },
  async me() {
    if (!localStorage.getItem(TOKEN_KEY)) return null
    try { const { data } = await api.get('auth/me/'); return data.user }
    catch (error) { if (error.response?.status === 401) localStorage.removeItem(TOKEN_KEY); throw error }
  },
  async login(credentials) { const { data } = await api.post('auth/login/', credentials); return saveSession(data) },
  async register(credentials) { const { data } = await api.post('auth/register/', credentials); return saveSession(data) },
  async logout() { try { await api.post('auth/logout/') } finally { localStorage.removeItem(TOKEN_KEY) } },
}
