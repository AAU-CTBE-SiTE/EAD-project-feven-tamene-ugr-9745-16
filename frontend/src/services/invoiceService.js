import api from './api'

export const getInvoices = async () => (await api.get('/api/invoices')).data
export const createInvoice = async (payload) => (await api.post('/api/invoices', payload)).data
export const updateInvoiceStatus = async (id, status) =>
  (await api.put(`/api/invoices/${id}/status`, { status })).data
