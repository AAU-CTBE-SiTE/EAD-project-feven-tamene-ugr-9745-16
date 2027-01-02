import api from './api'

export const getItems = async () => {
  const response = await api.get('/api/items')
  return response.data
}

export const getItemById = async (id) => {
  const response = await api.get(`/api/items/${id}`)
  return response.data
}

export const getItemsByCategory = async (categoryId) => {
  const response = await api.get(`/api/items/category/${categoryId}`)
  return response.data
}

export const getActiveItems = async () => {
  const response = await api.get('/api/items/active')
  return response.data
}

export const getLowStockItems = async () => {
  const response = await api.get('/api/items/low-stock')
  return response.data
}

export const createItem = async (item) => {
  const response = await api.post('/api/items', item)
  return response.data
}

export const updateItem = async (id, item) => {
  const response = await api.put(`/api/items/${id}`, item)
  return response.data
}

export const deleteItem = async (id) => {
  const response = await api.delete(`/api/items/${id}`)
  return response.data
}
