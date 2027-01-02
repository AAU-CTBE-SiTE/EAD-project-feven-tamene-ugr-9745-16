import api from './api'

export const getCategories = async () => {
  const response = await api.get('/api/categories')
  return response.data
}

export const getCategoryById = async (id) => {
  const response = await api.get(`/api/categories/${id}`)
  return response.data
}

export const createCategory = async (category) => {
  const response = await api.post('/api/categories', category)
  return response.data
}

export const updateCategory = async (id, category) => {
  const response = await api.put(`/api/categories/${id}`, category)
  return response.data
}

export const deleteCategory = async (id) => {
  const response = await api.delete(`/api/categories/${id}`)
  return response.data
}
