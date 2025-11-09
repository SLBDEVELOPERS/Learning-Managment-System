import { useEffect, useMemo, useState } from 'react'
import { listSessions, createSession, deleteSession } from '../api/sessions'
import { listCourses } from '../api/courses'
import Table from '../components/Table'
import ComboBox from '../components/ComboBox'

export default function Sessions() {
  // Data
  const [rows, setRows] = useState([])
  const [courses, setCourses] = useState([])

  // UI state
  const [filterCourseId, setFilterCourseId] = useState('')
  const [form, setForm] = useState({ courseId: '', startTime: '', endTime: '', location: '', meetLink: '' })
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)

  // Build course options and label map for display
  const courseOptions = useMemo(
    () =>
      courses.map(c => ({
        value: c.id,
        label: `${c.subjectName} • G${c.grade} • ${c.year} • ${c.teacherName}`,
      })),
    [courses]
  )
  const courseLabelMap = useMemo(
    () => Object.fromEntries(courseOptions.map(o => [String(o.value), o.label])),
    [courseOptions]
  )

  const loadSessions = async () => {
    try {
      setIsLoading(true)
      setError('')
      const sessions = await listSessions(filterCourseId ? +filterCourseId : undefined)
      setRows(sessions)
    } catch (ex) {
      setError(ex?.response?.data?.message || 'Failed to load sessions')
      setRows([])
    } finally {
      setIsLoading(false)
    }
  }

  const loadCourses = async () => {
    try {
      const cs = await listCourses()
      setCourses(cs)
    } catch {
      // non-fatal for sessions page; just leave courses empty
    }
  }

  useEffect(() => {
    loadCourses()
  }, [])

  useEffect(() => {
    loadSessions()
  }, [filterCourseId])

  // Create Session
  const handleCreateSession = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.courseId) {
      setError('Please select a Course')
      return
    }
    if (!form.startTime) {
      setError('Please enter a valid start time')
      return
    }
    if (!form.endTime) {
      setError('Please enter a valid end time')
      return
    }
    if (new Date(form.startTime) >= new Date(form.endTime)) {
      setError('End time must be after start time')
      return
    }

    try {
      setIsLoading(true)
      await createSession({ ...form, courseId: +form.courseId })
      setForm({ courseId: '', startTime: '', endTime: '', location: '', meetLink: '' })
      setShowCreateModal(false)
      await loadSessions()
    } catch (ex) {
      setError(ex?.response?.data?.message || 'Failed to create session')
    } finally {
      setIsLoading(false)
    }
  }

  // Delete Session
  const handleDeleteSession = async (id) => {
    try {
      setIsLoading(true)
      setError('')
      await deleteSession(id)
      await loadSessions()
    } catch (ex) {
      setError(ex?.response?.data?.message || 'Failed to delete session')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w mx-auto bg-white rounded-2xl shadow-xl p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-gray-900">Sessions</h2>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Loading...' : 'Create Session'}
          </button>
        </div>

        {error && <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</div>}
        {isLoading && <div className="mb-4 text-blue-600 text-sm text-center bg-blue-50 p-3 rounded-lg">Loading...</div>}

        {/* Filter by Course (ComboBox) */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="w-full sm:max-w-md">
            <ComboBox
              options={courseOptions}
              value={filterCourseId}
              onChange={v => setFilterCourseId(v)}
              placeholder="Filter by Course"
            />
          </div>
          <button
            onClick={loadSessions}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        {/* Sessions Table */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-4">Session List</h3>
          <Table
            columns={[
              { key: 'id', label: 'ID' },
              {
                key: 'courseId',
                label: 'Course',
                render: (r) => courseLabelMap[String(r.courseId)] ?? r.courseId
              },
              { key: 'startTime', label: 'Start' },
              { key: 'endTime', label: 'End' },
              { key: 'location', label: 'Location' },
              { key: 'meetLink', label: 'Link' },
              {
                key: 'actions',
                label: 'Actions',
                render: (r) => (
                  <button
                    className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                    onClick={() => handleDeleteSession(r.id)}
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

        {/* Create Session Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-900">Create New Session</h3>
                <button
                  onClick={() => {
                    setShowCreateModal(false)
                    setForm({ courseId: '', startTime: '', endTime: '', location: '', meetLink: '' })
                    setError('')
                  }}
                  className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                >
                  ×
                </button>
              </div>

              {error && <div className="mb-4 text-red-600 text-sm bg-red-50 p-2 rounded-lg">{error}</div>}

              <form className="space-y-3" onSubmit={handleCreateSession}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Course *</label>
                  <ComboBox
                    options={courseOptions}
                    value={form.courseId}
                    onChange={v => setForm({ ...form, courseId: v })}
                    placeholder="Select Course"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    value={form.startTime}
                    onChange={e => setForm({ ...form, startTime: e.target.value })}
                    type="datetime-local"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    value={form.endTime}
                    onChange={e => setForm({ ...form, endTime: e.target.value })}
                    type="datetime-local"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Location (Optional)</label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    placeholder="Enter location"
                    value={form.location}
                    onChange={e => setForm({ ...form, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Meet Link (Optional)</label>
                  <input
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    placeholder="Enter meet link"
                    value={form.meetLink}
                    onChange={e => setForm({ ...form, meetLink: e.target.value })}
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false)
                      setForm({ courseId: '', startTime: '', endTime: '', location: '', meetLink: '' })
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
                    {isLoading ? 'Creating...' : 'Create Session'}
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
