import api from './api'

export const getGoodsReceipts = async () => (await api.get('/api/receipts')).data
export const createGoodsReceipt = async (payload) => (await api.post('/api/receipts', payload)).data
