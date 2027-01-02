
import api from './api'

export const getAllPurchaseRequests = async () => {
  const response = await api.get('/api/purchase-requests')
  return response.data
}

export const getPurchaseRequestById = async (id) => {
  const response = await api.get(`/api/purchase-requests/${id}`)
  return response.data
}

export const getMyPurchaseRequests = async (requesterId) => {
  const response = await api.get(
    `/api/purchase-requests/requester/${requesterId}`
  )
  return response.data
}

export const getDepartmentPurchaseRequests = async (departmentId) => {
  const response = await api.get(
    `/api/purchase-requests/department/${departmentId}`
  )
  return response.data
}

export const createPurchaseRequest = async (requestData) => {
  const response = await api.post(
    '/api/purchase-requests',
    requestData
  )
  return response.data
}

export const approvePurchaseRequest = async (id) => {
  const response = await api.put(
    `/api/purchase-requests/${id}/approve`
  )
  return response.data
}

export const rejectPurchaseRequest = async (id, rejectionReason) => {
  const response = await api.put(
    `/api/purchase-requests/${id}/reject`,
    null,
    {
      params: { rejectionReason },
    }
  )
  return response.data
}
