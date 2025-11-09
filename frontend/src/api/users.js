import api from './client'
export const listUsers = () => api.get('/users').then(r=>r.data)
export const getUser = (id) => api.get(`/users/${id}`).then(r=>r.data)
export const createUser = (d) => api.post('/users', d).then(r=>r.data)
export const updateUser = (id, d) => api.put(`/users/${id}`, d).then(r=>r.data)
export const deleteUser = (id) => api.delete(`/users/${id}`).then(r=>r.data)