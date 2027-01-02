import api from './api'

export const getPurchaseOrders = async () => (await api.get('/api/purchase-orders')).data
export const createPurchaseOrder = async (payload) =>
  (await api.post('/api/purchase-orders', payload)).data
