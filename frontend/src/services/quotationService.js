import api from './api'

export const getAllQuotations = async () => {
  const response = await api.get('/api/quotations')
  return response.data
}

export const getQuotationById = async (id) => {
  const response = await api.get(`/api/quotations/${id}`)
  return response.data
}

export const getQuotationsByPurchaseRequest = async (purchaseRequestId) => {
  const response = await api.get(
    `/api/quotations/purchase-request/${purchaseRequestId}`
  )
  return response.data
}

export const getQuotationsBySupplier = async (supplierId) => {
  const response = await api.get(
    `/api/quotations/supplier/${supplierId}`
  )
  return response.data
}

export const createQuotation = async (quotationData) => {
  const response = await api.post('/api/quotations', quotationData)
  return response.data
}

export const acceptQuotation = async (id) => {
  const response = await api.put(`/api/quotations/${id}/accept`)
  return response.data
}

export const rejectQuotation = async (id) => {
  const response = await api.put(`/api/quotations/${id}/reject`)
  return response.data
}

