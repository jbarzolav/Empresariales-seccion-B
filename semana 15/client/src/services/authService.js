import { api, authTokens } from './api'

export const authService = {
  async me() {
    if (!authTokens.access()) return null
    try {
      const { data } = await api.get('auth/me/')
      return data.user
    } catch (error) {
      if (error.response?.status === 401) authTokens.clear()
      throw error
    }
  },
  async login(credentials) {
    const { data } = await api.post('auth/token/', {
      username: credentials.email,
      password: credentials.password,
    })
    authTokens.save(data)
    const { data: current } = await api.get('auth/me/')
    return current.user
  },
  async register(credentials) {
    const { data } = await api.post('auth/register/', credentials)
    authTokens.save(data)
    return data.user
  },
  async logout() {
    try { await api.post('auth/logout/', { refresh: authTokens.refresh() }) }
    finally { authTokens.clear() }
  },
}
