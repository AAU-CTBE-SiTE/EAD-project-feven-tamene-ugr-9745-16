import api from './api'


export const getSuppliers = async () => {
  const response = await api.get('/api/suppliers')
  return response.data
}


export const getSupplierById = async (id) => {
  const response = await api.get(`/api/suppliers/${id}`)
  return response.data
}

export const createSupplier = async (supplier) => {
  const response = await api.post('/api/suppliers', supplier)
  return response.data
}

export const updateSupplier = async (id, supplier) => {
  const response = await api.put(`/api/suppliers/${id}`, supplier)
  return response.data
}

export const deleteSupplier = async (id) => {
  const response = await api.delete(`/api/suppliers/${id}`)
  return response.data
}
