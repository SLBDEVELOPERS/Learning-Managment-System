import { useEffect, useState } from 'react'
import { listPaymentProofs, approveProof, rejectProof } from '../api/payments'

export default function VerifyPayments() {
  const [items, setItems] = useState([])
  const [err, setErr] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectId, setRejectId] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  const load = async () => {
    try {
      setIsLoading(true)
      setErr('')
      const data = await listPaymentProofs('PENDING')
      setItems(data || [])
    } catch (e) {
      setErr('Failed to load pending payments')
      setItems([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  const handleApprove = async (id) => {
    try {
      setIsLoading(true)
      setErr('')
      await approveProof(id)
      await load()
    } catch (e) {
      setErr('Approve failed')
    } finally {
      setIsLoading(false)
    }
  }

  const openReject = (id) => {
    setRejectId(id)
    setRejectReason('')
    setShowRejectModal(true)
  }

  const handleReject = async (e) => {
    e?.preventDefault?.()
    if (!rejectReason.trim()) return
    try {
      setIsLoading(true)
      setErr('')
      await rejectProof(rejectId, rejectReason.trim())
      setShowRejectModal(false)
      setRejectId(null)
      setRejectReason('')
      await load()
    } catch (e) {
      setErr('Reject failed')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w mx-auto bg-white rounded-2xl shadow-xl p-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900">Verify Payments</h2>
          <button
            onClick={load}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* Status banners */}
        {err && (
          <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">{err}</div>
        )}
        {isLoading && !items.length && (
          <div className="mb-4 text-blue-600 text-sm text-center bg-blue-50 p-3 rounded-lg">Loading...</div>
        )}

        {/* Content card */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-gray-900">Review Queue</h3>
            <span className="text-sm text-gray-500">{items.length} pending</span>
          </div>

          {items.length === 0 && !isLoading ? (
            <div className="text-center text-gray-600 text-sm bg-gray-50 border border-dashed border-gray-200 rounded-lg p-6">
              No pending payment proofs.
            </div>
          ) : (
            <ul className="space-y-3">
              {items.map((it) => (
                <li key={it.id} className="border rounded-xl p-4 hover:shadow-md transition-shadow">
                  <div className="flex flex-wrap items-center gap-3 justify-between">
                    <div>
                      <div className="font-medium text-gray-900">Enrollment #{it.enrollmentId}</div>
                      <div className="text-sm text-gray-600">
                        {it.amount} • {it.method} • {it.date}
                      </div>
                    </div>

                    <a
                      className="text-blue-600 hover:text-blue-800 font-medium"
                      href={`http://localhost:8080${it.fileUrl}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View File
                    </a>

                    <div className="flex gap-2">
                      <button
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
                        onClick={() => handleApprove(it.id)}
                        disabled={isLoading}
                      >
                        Approve
                      </button>
                      <button
                        className="bg-red-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-red-700 focus:outline-none disabled:opacity-50 transition-colors"
                        onClick={() => openReject(it.id)}
                        disabled={isLoading}
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold text-gray-900">Reject Payment Proof</h3>
              <button
                onClick={() => { setShowRejectModal(false); setRejectReason('') }}
                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
              >
                ×
              </button>
            </div>

            <form className="space-y-3" onSubmit={handleReject}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason *</label>
                <textarea
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="Enter reason for rejection"
                  rows={4}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  required
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">This message will be shared with the student/parent.</p>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setShowRejectModal(false); setRejectReason('') }}
                  className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-300 focus:outline-none transition-colors"
                  disabled={isLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-red-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-red-700 focus:outline-none disabled:opacity-50 transition-colors"
                  disabled={isLoading || !rejectReason.trim()}
                >
                  {isLoading ? 'Submitting...' : 'Reject'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
