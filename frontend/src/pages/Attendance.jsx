import { useEffect, useMemo, useState } from 'react'
import { listAttendance, createAttendance, updateAttendance, deleteAttendance } from '../api/attendance'
import { listSessions } from '../api/sessions'
import { listUsers } from '../api/users'
import { listCourses } from '../api/courses'
import Table from '../components/Table'
import ComboBox from '../components/ComboBox'

export default function Attendance() {
  // Data caches
  const [courses, setCourses] = useState([])
  const [sessions, setSessions] = useState([])
  const [users, setUsers] = useState([])

  // Filter + UI state
  const [filterCourseId, setFilterCourseId] = useState('')
  const [filterSessionId, setFilterSessionId] = useState('')
  const [rows, setRows] = useState([])
  const [form, setForm] = useState({ sessionId: '', studentId: '', status: 'PRESENT', markedById: '' })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Option builders
  const courseOptions = useMemo(
    () => courses.map(c => ({ value: c.id, label: `${c.subjectName} • G${c.grade} • ${c.year} • ${c.teacherName}` })),
    [courses]
  )
  const courseLabelMap = useMemo(
    () => Object.fromEntries(courseOptions.map(o => [String(o.value), o.label])),
    [courseOptions]
  )

  const sessionOptions = useMemo(() => {
    const list = filterCourseId ? sessions.filter(s => String(s.courseId) === String(filterCourseId)) : sessions
    return list.map(s => ({
      value: s.id,
      label: `${courseLabelMap[String(s.courseId)] ?? `Course #${s.courseId}`} • ${String(s.startTime || '').replace('T',' ')}`
    }))
  }, [sessions, filterCourseId, courseLabelMap])

  const studentOptions = useMemo(
    () => users.filter(u => u.role === 'STUDENT').map(s => ({ value: s.id, label: `${s.name} (G${s.grade ?? '-'})` })),
    [users]
  )
  const studentLabelMap = useMemo(
    () => Object.fromEntries(studentOptions.map(o => [String(o.value), o.label])),
    [studentOptions]
  )

  // Loads
  const loadCourses = async () => { try { setCourses(await listCourses()) } catch {} }
  const loadUsers = async () => { try { setUsers(await listUsers()) } catch {} }
  const loadSessions = async (courseId) => {
    try {
      const data = await listSessions(courseId ? +courseId : undefined)
      setSessions(data)
    } catch {}
  }
  const loadAttendance = async () => {
    if (!filterSessionId) {
      setRows([])
      return
    }
    try {
      setIsLoading(true); setError('')
      setRows(await listAttendance(+filterSessionId))
    } catch (ex) {
      setError(ex?.response?.data?.message || 'Failed to load attendance')
      setRows([])
    } finally {
      setIsLoading(false)
    }
  }

  // Init
  useEffect(() => { loadCourses(); loadUsers(); loadSessions() }, [])
  useEffect(() => { loadSessions(filterCourseId) }, [filterCourseId])
  useEffect(() => { loadAttendance() }, [filterSessionId])

  // Create Attendance
  const handleCreateAttendance = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.sessionId) { setError('Please select a Session'); return }
    if (!form.studentId) { setError('Please select a Student'); return }
    if (form.markedById && (isNaN(+form.markedById) || +form.markedById <= 0)) {
      setError('Please enter a valid User ID for Marked By, or leave it empty'); return
    }

    try {
      setIsLoading(true)
      await createAttendance({
        ...form,
        sessionId: +form.sessionId,
        studentId: +form.studentId,
        markedById: form.markedById ? +form.markedById : undefined
      })
      setForm({ sessionId: '', studentId: '', status: 'PRESENT', markedById: '' })
      setShowCreateModal(false)
      await loadAttendance()
    } catch (ex) {
      setError(ex?.response?.data?.message || 'Failed to create attendance record')
    } finally {
      setIsLoading(false)
    }
  }

  // Update Attendance
  const handleUpdateAttendance = async (id, status) => {
    try {
      setIsLoading(true); setError('')
      await updateAttendance(id, status)
      await loadAttendance()
    } catch (ex) {
      setError(ex?.response?.data?.message || 'Failed to update attendance')
    } finally {
      setIsLoading(false)
    }
  }

  // Delete Attendance
  const handleDeleteAttendance = async (id) => {
    try {
      setIsLoading(true); setError('')
      await deleteAttendance(id)
      await loadAttendance()
    } catch (ex) {
      setError(ex?.response?.data?.message || 'Failed to delete attendance')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900">Attendance</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Add Attendance'}
          </button>
        </div>

        {error && <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</div>}
        {isLoading && <div className="mb-4 text-blue-600 text-sm text-center bg-blue-50 p-3 rounded-lg">Loading...</div>}

        {/* Filters */}
        <div className="grid sm:grid-cols-3 gap-3 mb-6">
          <ComboBox
            options={courseOptions}
            value={filterCourseId}
            onChange={v => { setFilterCourseId(v); setFilterSessionId('') }}
            placeholder="Filter by Course"
          />
          <ComboBox
            options={sessionOptions}
            value={filterSessionId}
            onChange={v => setFilterSessionId(v)}
            placeholder="Select Session"
          />
          <button
            onClick={loadAttendance}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Load'}
          </button>
        </div>

        {/* Attendance Table */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Attendance Records</h3>
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              {
                key: 'studentId',
                label: 'Student',
                render: (r) => studentLabelMap[String(r.studentId)] ?? r.studentId
              },
              {
                key: 'status',
                label: 'Status',
                render: (r) => (
                  <select
                    className="w-full max-w-[160px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors disabled:opacity-50"
                    value={r.status}
                    onChange={e => handleUpdateAttendance(r.id, e.target.value)}
                    disabled={isLoading}
                  >
                    <option>PRESENT</option>
                    <option>LATE</option>
                    <option>ABSENT</option>
                  </select>
                )
              },
              {
                key: 'actions',
                label: 'Actions',
                render: (r) => (
                  <button
                    className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                    onClick={() => handleDeleteAttendance(r.id)}
                    disabled={isLoading}
                  >
                    Delete
                  </button>
                )
              }
            ]}
            rows={rows}
          />
        </div>

        {/* Create Attendance Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Add Attendance Record</h3>
                <button
                  onClick={() => {
                    setShowCreateModal(false)
                    setForm({ sessionId: '', studentId: '', status: 'PRESENT', markedById: '' })
                    setError('')
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                >
                  ×
                </button>
              </div>

              {error && <div className="mb-4 text-red-600 text-sm bg-red-50 p-2 rounded-lg">{error}</div>}

              <form className="space-y-3" onSubmit={handleCreateAttendance}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Course (to narrow sessions)</label>
                  <ComboBox
                    options={courseOptions}
                    value={filterCourseId}
                    onChange={v => { setFilterCourseId(v); setForm({ ...form, sessionId: '' }) }}
                    placeholder="Pick Course (optional)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Session *</label>
                  <ComboBox
                    options={sessionOptions}
                    value={form.sessionId}
                    onChange={v => setForm({ ...form, sessionId: v })}
                    placeholder="Select Session"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Student *</label>
                  <ComboBox
                    options={studentOptions}
                    value={form.studentId}
                    onChange={v => setForm({ ...form, studentId: v })}
                    placeholder="Select Student"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    value={form.status}
                    onChange={e => setForm({ ...form, status: e.target.value })}
                  >
                    <option>PRESENT</option>
                    <option>LATE</option>
                    <option>ABSENT</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Marked By (User ID, Optional)</label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    placeholder="Enter User ID"
                    value={form.markedById}
                    onChange={e => setForm({ ...form, markedById: e.target.value })}
                    type="number"
                    min="1"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false)
                      setForm({ sessionId: '', studentId: '', status: 'PRESENT', markedById: '' })
                      setError('')
                    }}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium hover:bg-gray-300 focus:outline-none transition-colors"
                    disabled={isLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Adding...' : 'Add Record'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
