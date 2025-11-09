// src/api/reports.js
import api from './client'

// Month-wise Payments Report (JSON list)
export const listPaymentsReport = (params) =>
  api.get('/reports/payments', { params }).then(r => r.data)

// CSV export (returns a Blob)
// Caller can trigger the download using the returned blob
export const exportPaymentsCsv = (params) =>
  api.get('/reports/payments/export', { params, responseType: 'blob' }).then(r => r.data)

// (Optional) unpaid-only convenience
export const listUnpaidOnly = (params) =>
  api.get('/reports/payments/unpaid', { params }).then(r => r.data)


const onExport = async () => {
  try {
    setIsLoading(true)
    const blob = await exportPaymentsCsv({
      year: Number(year),
      month: Number(month),
      courseId: courseId ? Number(courseId) : undefined,
      onlyUnpaid: Boolean(onlyUnpaid)
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `payments-${year}-${String(month).padStart(2, '0')}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(a.href)
  } catch (ex) {
    setError(ex?.response?.data?.message || ex?.message || 'Export failed')
  } finally {
    setIsLoading(false)
  }
}
