import api from './client'
export const listSessions = (courseId) => api.get('/sessions', { params: { courseId }}).then(r=>r.data)
export const getSession = (id) => api.get(`/sessions/${id}`).then(r=>r.data)
export const createSession = (d) => api.post('/sessions', d).then(r=>r.data)
export const updateSession = (id, d) => api.put(`/sessions/${id}`, d).then(r=>r.data)
export const deleteSession = (id) => api.delete(`/sessions/${id}`).then(r=>r.data)