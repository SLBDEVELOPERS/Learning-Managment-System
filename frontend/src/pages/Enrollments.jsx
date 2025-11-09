import { useEffect, useMemo, useState } from 'react'
import { listEnrollments, createEnrollment, updateEnrollmentStatus, deleteEnrollment } from '../api/enrollments'
import { listCourses } from '../api/courses'
import { listUsers } from '../api/users'
import Table from '../components/Table'
import ComboBox from '../components/ComboBox'

export default function Enrollments() {
    // State Management
    const [rows, setRows] = useState([])
    const [courses, setCourses] = useState([])
    const [users, setUsers] = useState([])
    const [form, setForm] = useState({ courseId: '', studentId: '', status: 'PENDING' })
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showCreateModal, setShowCreateModal] = useState(false)

    // Data Fetching
    // const loadEnrollments = async () => {
    //     try {
    //         setIsLoading(true)
    //         setError('')
    //         const enrollments = await listEnrollments()
    //         setRows(enrollments)
    //     } catch (ex) {
    //         setError(ex?.response?.data?.message || 'Failed to load enrollments')
    //         setRows([])
    //     } finally {
    //         setIsLoading(false)
    //     }
    // }

    // useEffect(() => {
    //     loadEnrollments()
    // }, [])

    const load = async () => {
        const [e, c, u] = await Promise.all([listEnrollments(), listCourses(), listUsers()])
        setRows(e); setCourses(c); setUsers(u)
    }
    useEffect(() => { load() }, [])

    // Create Enrollment
    const handleCreateEnrollment = async (e) => {
        e.preventDefault()
        setError('')

        // Validation
        if (!form.courseId || isNaN(+form.courseId) || +form.courseId <= 0) {
            setError('Please enter a valid Course ID')
            return
        }
        if (!form.studentId || isNaN(+form.studentId) || +form.studentId <= 0) {
            setError('Please enter a valid Student ID')
            return
        }

        try {
            setIsLoading(true)
            await createEnrollment({
                ...form,
                courseId: +form.courseId,
                studentId: +form.studentId
            })
            setForm({ courseId: '', studentId: '', status: 'PENDING' })
            setShowCreateModal(false)
            await load()
        } catch (ex) {
            console.log(ex)
            setError(ex?.response?.data?.message || 'Failed to create enrollment')
        } finally {
            setIsLoading(false)
        }
    }

    // Update Enrollment Status
    const handleUpdateEnrollment = async (id, status) => {
        try {
            setIsLoading(true)
            setError('')
            await updateEnrollmentStatus(id, status)
            await load()
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to update enrollment')
        } finally {
            setIsLoading(false)
        }
    }

    // Delete Enrollment
    const handleDeleteEnrollment = async (id) => {
        try {
            setIsLoading(true)
            setError('')
            await deleteEnrollment(id)
            await load()
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to delete enrollment')
        } finally {
            setIsLoading(false)
        }
    }

    const courseOptions = useMemo(() => courses.map(c => ({ value: c.id, label: `${c.subjectName} • G${c.grade} • ${c.year} • ${c.teacherName}` })), [courses])
    const studentOptions = useMemo(() => users.filter(u => u.role === 'STUDENT').map(s => ({ value: s.id, label: `${s.name} (G${s.grade ?? '-'})` })), [users])

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-xl p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-gray-900">Enrollments</h2>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Loading...' : 'Add Enrollment'}
                    </button>
                </div>

                {error && <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</div>}
                {isLoading && <div className="mb-4 text-blue-600 text-sm text-center bg-blue-50 p-3 rounded-lg">Loading...</div>}

                {/* Enrollment Table */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Enrollment List</h3>
                    <Table
                        columns={[
                            { key: 'id', label: 'ID' },
                            { key: 'subjectName', label: 'Subject' },
                            { key: 'grade', label: 'Grade' },
                            { key: 'year', label: 'Year' },
                            { key: 'studentName', label: 'Student' },
                            {
                                key: 'status',
                                label: 'Status',
                                render: (r) => (
                                    <select
                                        className="w-full max-w-[160px] px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors disabled:opacity-50"
                                        value={r.status}
                                        onChange={e => handleUpdateEnrollment(r.id, e.target.value)}
                                        disabled={isLoading}
                                    >
                                        <option>PENDING</option>
                                        <option>ACTIVE</option>
                                        <option>SUSPENDED</option>
                                    </select>
                                )
                            },
                            {
                                key: 'actions',
                                label: 'Actions',
                                render: (r) => (
                                    <button
                                        className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                                        onClick={() => handleDeleteEnrollment(r.id)}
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

                {/* Create Enrollment Modal */}
                {showCreateModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-semibold text-gray-900">Add Enrollment</h3>
                                <button
                                    onClick={() => {
                                        setShowCreateModal(false)
                                        setForm({ courseId: '', studentId: '', status: 'PENDING' })
                                        setError('')
                                    }}
                                    className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                                >
                                    ×
                                </button>
                            </div>

                            {error && <div className="mb-4 text-red-600 text-sm bg-red-50 p-2 rounded-lg">{error}</div>}

                            <form className="space-y-3" onSubmit={handleCreateEnrollment}>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Course ID *</label>

                                    <ComboBox
                                                                            options={courseOptions}
                                                                            value={form.courseId}
                                                                            onChange={v => setForm({ ...form, courseId: v })}
                                                                            placeholder="Select a Course"
                                                                        />

                                    {/* <input
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        placeholder="Enter Course ID"
                                        value={form.courseId}
                                        onChange={e => setForm({ ...form, courseId: e.target.value })}
                                        type="number"
                                        min="1"
                                        required
                                    /> */}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Student ID *</label>

                                    <ComboBox
                                                                            options={studentOptions}
                                                                            value={form.studentId}
                                                                            onChange={v => setForm({ ...form, studentId: v })}
                                                                            placeholder="Select a Student"
                                                                        />
                                        
                                    {/* <input
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        placeholder="Enter Student ID"
                                        value={form.studentId}
                                        onChange={e => setForm({ ...form, studentId: e.target.value })}
                                        type="number"
                                        min="1"
                                        required
                                    /> */}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                                    <select
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        value={form.status}
                                        onChange={e => setForm({ ...form, status: e.target.value })}
                                    >
                                        <option>PENDING</option>
                                        <option>ACTIVE</option>
                                        <option>SUSPENDED</option>
                                    </select>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowCreateModal(false)
                                            setForm({ courseId: '', studentId: '', status: 'PENDING' })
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
                                        {isLoading ? 'Adding...' : 'Add Enrollment'}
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