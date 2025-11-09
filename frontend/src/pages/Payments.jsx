import { useState, useEffect, useMemo } from 'react'
import { uploadPaymentProof } from '../api/payments'
import { listEnrollments } from '../api/enrollments'
import ComboBox from '../components/ComboBox'

export default function Payments() {
    // State Management
    const [enrollmentId, setEnrollmentId] = useState('')
    const [amount, setAmount] = useState('')
    const [method, setMethod] = useState('bank')
    const [date, setDate] = useState(new Date().toISOString().slice(0, 10))
    const [note, setNote] = useState('')
    const [file, setFile] = useState(null)
    const [resp, setResp] = useState(null)
    const [err, setErr] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [enrollments, setEnrollments] = useState([])

// Load Enrollment List
    useEffect(() => {
        const load = async () => {
            try {
                const e = await listEnrollments()
                setEnrollments(e)
            } catch (ex) {
                console.error('Failed to load enrollments', ex)
            }
        }
        load()
    }, [])

    const enrollmentOptions = useMemo(
        () =>
            enrollments.map(e => ({
                value: e.id,
                label: `#${e.id} • ${e.subjectName} • ${e.studentName} • ${e.status}`
            })),
        [enrollments]
    )

    // Form Submission
    const handleSubmit = async (e) => {
        e.preventDefault()
        setErr('')
        setResp(null)

        // Basic validation
        if (!enrollmentId || !amount || !method || !date) {
            setErr('Please fill in all required fields')
            return
        }
        if (isNaN(+enrollmentId) || +enrollmentId <= 0) {
            setErr('Please enter a valid Enrollment ID')
            return
        }
        if (isNaN(+amount) || +amount <= 0) {
            setErr('Please enter a valid amount')
            return
        }

        try {
            setIsLoading(true)
            const fd = new FormData()
            fd.append('enrollmentId', +enrollmentId)
            fd.append('amount', +amount)
            fd.append('method', method)
            fd.append('date', date)
            if (note) fd.append('note', note)
            if (file) fd.append('file', file)
            const r = await uploadPaymentProof(fd)
            setResp(r)
            setEnrollmentId('')
            setAmount('')
            setMethod('bank')
            setDate(new Date().toISOString().slice(0, 10))
            setNote('')
            setFile(null)
        } catch (ex) {
            setErr(ex?.response?.data?.message || 'Upload failed')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8">
                <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">Upload Payment Proof</h2>
                {err && <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">{err}</div>}
                {isLoading && <div className="mb-4 text-blue-600 text-sm text-center bg-blue-50 p-3 rounded-lg">Uploading...</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Enrollment *</label>
                        <ComboBox
                            options={enrollmentOptions}
                            value={enrollmentId}
                            onChange={v => setEnrollmentId(v)}
                            placeholder="Select an Enrollment"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Amount *</label>
                        <input
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                            placeholder="Enter amount"
                            value={amount}
                            onChange={e => setAmount(e.target.value)}
                            type="number"
                            min="0.01"
                            step="0.01"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method *</label>
                        <select
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                            value={method}
                            onChange={e => setMethod(e.target.value)}
                            required
                        >
                            <option value="bank">Bank Transfer</option>
                            <option value="card">Credit/Debit Card</option>
                            <option value="cash">Cash</option>
                            <option value="other">Other</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                        <input
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            type="date"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Note (Optional)</label>
                        <input
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                            placeholder="Enter any notes"
                            value={note}
                            onChange={e => setNote(e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Payment Proof (Optional)</label>
                        <input
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                            type="file"
                            onChange={e => setFile(e.target.files[0])}
                        />
                    </div>
                    <button
                        className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Submitting...' : 'Submit'}
                    </button>
                </form>

                {resp && (
                    <div className="mt-6 p-4 bg-gray-50 rounded-lg shadow-sm">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">Response</h3>
                        <pre className="text-sm text-gray-700 bg-white p-3 rounded-lg overflow-auto">
                            {JSON.stringify(resp, null, 2)}
                        </pre>
                    </div>
                )}
            </div>
        </div>
    )
}