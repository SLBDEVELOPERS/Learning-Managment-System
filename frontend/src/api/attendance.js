import api from './client'
export const listAttendance = (sessionId) => api.get('/attendance', { params: { sessionId }}).then(r=>r.data)
export const createAttendance = (d) => api.post('/attendance', d).then(r=>r.data)
export const updateAttendance = (id, status) => api.put(`/attendance/${id}`, null, { params: { status }}).then(r=>r.data)
export const deleteAttendance = (id) => api.delete(`/attendance/${id}`).then(r=>r.data)