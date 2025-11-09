import api from './client'
export const listEnrollments = (params={}) => api.get('/enrollments', { params }).then(r=>r.data)
export const getEnrollment = (id) => api.get(`/enrollments/${id}`).then(r=>r.data)
export const createEnrollment = (d) => api.post('/enrollments', d).then(r=>r.data)
export const updateEnrollmentStatus = (id, status) => api.put(`/enrollments/${id}/status`, null, { params: { status }}).then(r=>r.data)
export const deleteEnrollment = (id) => api.delete(`/enrollments/${id}`).then(r=>r.data)