import api from './client'
export const listCourses = () => api.get('/courses').then(r=>r.data)
export const getCourse = (id) => api.get(`/courses/${id}`).then(r=>r.data)
export const createCourse = (d) => api.post('/courses', d).then(r=>r.data)
export const updateCourse = (id, d) => api.put(`/courses/${id}`, d).then(r=>r.data)
export const deleteCourse = (id) => api.delete(`/courses/${id}`).then(r=>r.data)