import { api } from './api'

export function catalogResource(segment) {
  const collection = 'catalog/' + segment + '/'
  const detail = (id) => collection + id + '/'

  return {
    async list({ signal, params } = {}) {
      return (await api.get(collection, { signal, params })).data
    },
    async get(id, { signal } = {}) {
      return (await api.get(detail(id), { signal })).data
    },
    async create(fields) {
      return (await api.post(collection, fields)).data
    },
    async update(id, fields) {
      return (await api.patch(detail(id), fields)).data
    },
    async remove(id) {
      await api.delete(detail(id))
    },
  }
}

