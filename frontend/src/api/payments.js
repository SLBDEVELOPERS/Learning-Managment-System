import api from './client'
export const uploadPaymentProof = (formData) => api.post('/payments/proofs', formData, { headers: { 'Content-Type': 'multipart/form-data' }}).then(r=>r.data)
export const listPaymentProofs = (status) => api.get('/payments/proofs', { params: { status }}).then(r=>r.data)
export const approveProof = (id) => api.post(`/payments/proofs/${id}/approve`).then(r=>r.data)
export const rejectProof = (id, reason) => api.post(`/payments/proofs/${id}/reject`, null, { params: { reason }})