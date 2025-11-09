import api from './client'
export const listSubjects = () => api.get('/subjects').then(r=>r.data)
export const getSubject = (id) => api.get(`/subjects/${id}`).then(r=>r.data)
export const createSubject = (d) => api.post('/subjects', d).then(r=>r.data)
export const updateSubject = (id, d) => api.put(`/subjects/${id}`, d).then(r=>r.data)
export const deleteSubject = (id) => api.delete(`/subjects/${id}`).then(r=>r.data)