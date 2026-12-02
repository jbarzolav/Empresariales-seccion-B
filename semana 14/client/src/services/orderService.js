import { api } from './api'

export const orderService = {
  async list() { const { data } = await api.get('catalog/orders/'); return Array.isArray(data) ? data : (data.results || []) },
  async create(lines) { const { data } = await api.post('catalog/orders/', { lines }); return data },
}
