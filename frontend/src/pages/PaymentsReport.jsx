import { useEffect, useMemo, useState } from 'react'
import Table from '../components/Table'
import ComboBox from '../components/ComboBox'
import { listCourses } from '../api/courses'
import { listPaymentsReport, exportPaymentsCsv } from '../api/reports'

export default function PaymentsReport() {
  // Filters
  const now = new Date()
  const [year, setYear] = useState(now.getFullYear())
  const [month, setMonth] = useState(now.getMonth() + 1) // 1..12
  const [courseId, setCourseId] = useState('')
  const [onlyUnpaid, setOnlyUnpaid] = useState(false)

  // Data
  const [courses, setCourses] = useState([])
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const courseOptions = useMemo(() => (
    [{ value: '', label: 'All Courses' }].concat(
      (courses || []).map(c => ({ value: String(c.id), label: `${c.subjectName} (G${c.grade} ${c.year})` }))
    )
  ), [courses])

  const loadCourses = async () => {
    try {
      const list = await listCourses()
      setCourses(list || [])
    } catch (ex) {
      console.error(ex)
    }
  }

  const loadReport = async () => {
    try {
      setIsLoading(true)
      setError('')
      const data = await listPaymentsReport({
        year: Number(year),
        month: Number(month),
        courseId: courseId ? Number(courseId) : undefined,
        onlyUnpaid: Boolean(onlyUnpaid)
      })
      setRows(Array.isArray(data) ? data : [])
    } catch (ex) {
      setRows([])
      const msg = ex?.response?.data?.message || ex?.message || 'Failed to load report'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadCourses()
  }, [])

  useEffect(() => {
    // Auto-load when filters change
    loadReport()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month, courseId, onlyUnpaid])

  const columns = [
  { key: 'studentName', label: 'Student' },
  { key: 'courseTitle', label: 'Course' },
  { key: 'teacherName', label: 'Teacher' },
  { key: 'year', label: 'Year', width: 90 },
  { key: 'month', label: 'Month', width: 90, render: r => String(r.month).padStart(2, '0') },
  { key: 'amount', label: 'Paid', width: 140, render: r => (r.amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 }) },
  // Optional if backend sends amountDue:
  // { key: 'amountDue', label: 'Due', width: 120, render: r => (r.amountDue ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 }) },
  {
    key: 'status',
    label: 'Status',
    width: 140,
    render: (r) => {
      const cls =
        r.status === 'PAID' ? 'bg-green-100 text-green-700' :
        r.status === 'PARTIAL' ? 'bg-amber-100 text-amber-700' :
        'bg-red-100 text-red-700';
      return <span className={`px-2 py-1 rounded-full text-xs font-semibold ${cls}`}>{r.status}</span>
    }
  }
]

//   const columns = [
//     { key: 'studentName', label: 'Student' },
//     { key: 'courseTitle', label: 'Course' },
//     { key: 'teacherName', label: 'Teacher' },
//     { key: 'year', label: 'Year', width: 90 },
//     { key: 'month', label: 'Month', width: 90, render: r => String(r.month).padStart(2, '0') },
//     { key: 'amount', label: 'Amount', width: 120, render: r => (r.amount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
//     {
//       key: 'status',
//       label: 'Status',
//       width: 120,
//       render: (r) => (
//         <span className={`px-2 py-1 rounded-full text-xs font-semibold ${r.status === 'PAID' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
//           {r.status}
//         </span>
//       )
//     }
//   ]

  const onExport = async () => {
    try {
      setIsLoading(true)
      await exportPaymentsCsv({
        year: Number(year),
        month: Number(month),
        courseId: courseId ? Number(courseId) : undefined,
        onlyUnpaid: Boolean(onlyUnpaid)
      })
    } catch (ex) {
      const msg = ex?.response?.data?.message || ex?.message || 'Export failed'
      setError(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w mx-auto bg-white rounded-2xl shadow-xl p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900">Month-wise Payments</h2>
          <div className="flex gap-3">
            <button
              onClick={loadReport}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
              disabled={isLoading}
            >
              {isLoading ? 'Loading…' : 'Refresh'}
            </button>
            <button
              onClick={onExport}
              className="bg-white border border-gray-300 text-gray-700 py-2 px-4 rounded-lg font-medium hover:bg-gray-50 focus:outline-none disabled:opacity-50 transition-colors"
              disabled={isLoading}
            >
              Export CSV
            </button>
          </div>
        </div>

        {error && <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</div>}
        {isLoading && <div className="mb-4 text-blue-600 text-sm text-center bg-blue-50 p-3 rounded-lg">Loading…</div>}

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Filters</h3>
          <div className="grid md:grid-cols-4 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Year *</label>
              <input
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                type="number"
                min="2000"
                max={now.getFullYear() + 1}
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Month *</label>
              <select
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                  <option key={m} value={m}>{String(m).padStart(2, '0')}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course (Optional)</label>
              <ComboBox
                options={courseOptions}
                value={courseId}
                onChange={v => setCourseId(v)}
                placeholder="All Courses"
              />
            </div>
            <div className="flex items-end">
              <label className="inline-flex items-center gap-2 text-sm text-gray-700">
                <input type="checkbox" className="rounded" checked={onlyUnpaid} onChange={e => setOnlyUnpaid(e.target.checked)} />
                Only Unpaid
              </label>
            </div>
          </div>
        </div>

        {/* Report Table */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Report</h3>
          <Table columns={columns} rows={rows} />
        </div>
      </div>
    </div>
  )
}