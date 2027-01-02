import api from './api'

export const getUsers = async () => (await api.get('/api/users')).data
export const getDepartments = async () => (await api.get('/api/departments')).data
export const createUser = async (payload) => (await api.post('/api/users', payload)).data
export const updateUser = async (id, payload) => (await api.put(`/api/users/${id}`, payload)).data
export const setUserActive = async (id, active) =>
  (await api.patch(`/api/users/${id}/active`, null, { params: { active } })).data
