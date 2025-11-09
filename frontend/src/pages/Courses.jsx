import { useEffect, useMemo, useState } from 'react'
import { listCourses, createCourse, deleteCourse } from '../api/courses'
import { listSubjects } from '../api/subjects'
import { listUsers } from '../api/users'
import Table from '../components/Table'
import ComboBox from '../components/ComboBox'

export default function Courses() {
    // State Management
    const [rows, setRows] = useState([])
    const [subjects, setSubjects] = useState([])
    const [users, setUsers] = useState([])
    const [form, setForm] = useState({
        subjectId: '',
        teacherId: '',
        grade: '',
        year: new Date().getFullYear()
    })
    const [filter, setFilter] = useState({ grade: '', subjectId: '' })
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showCreateModal, setShowCreateModal] = useState(false)

    // Data Fetching
    const loadData = async () => {
        try {
            setIsLoading(true)
            setError('')
            const [courses, subjects, users] = await Promise.all([listCourses(), listSubjects(), listUsers()])
            setRows(courses)
            setSubjects(subjects)
            setUsers(users)
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to load data')
            setRows([])
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadData()
    }, [])

    // Memoized Options for ComboBox
    const teacherOptions = useMemo(() => 
        users
            .filter(u => u.role === 'TEACHER')
            .map(u => ({ value: u.id.toString(), label: `${u.name} (${u.email})` })), 
        [users]
    )
    const subjectOptions = useMemo(() => 
        subjects.map(s => ({ value: s.id.toString(), label: s.name })), 
        [subjects]
    )

    // Filtered Rows
    const filteredRows = rows.filter(r => {
        if (filter.grade && String(r.grade) !== String(filter.grade)) return false
        if (filter.subjectId && String(r.subjectId || r.subjectName) !== String(filter.subjectId)) return false
        return true
    })

    // Create Course
    const handleCreateCourse = async (e) => {
        e.preventDefault()
        setError('')

        // Validation
        if (!form.subjectId || isNaN(+form.subjectId) || +form.subjectId <= 0) {
            setError('Please select a valid Subject')
            return
        }
        if (!form.teacherId || isNaN(+form.teacherId) || +form.teacherId <= 0) {
            setError('Please select a valid Teacher')
            return
        }
        if (!form.grade || isNaN(+form.grade) || +form.grade < 1 || +form.grade > 13) {
            setError('Please enter a valid grade between 1 and 13')
            return
        }
        if (!form.year || isNaN(+form.year) || +form.year < 2000 || +form.year > new Date().getFullYear() + 1) {
            setError('Please enter a valid year')
            return
        }

        try {
            setIsLoading(true)
            await createCourse({
                subjectId: +form.subjectId,
                teacherId: +form.teacherId,
                grade: +form.grade,
                year: +form.year
            })
            setForm({ subjectId: '', teacherId: '', grade: '', year: new Date().getFullYear() })
            setShowCreateModal(false)
            await loadData()
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to create course')
        } finally {
            setIsLoading(false)
        }
    }

    // Delete Course
    const handleDeleteCourse = async (id) => {
        try {
            setIsLoading(true)
            setError('')
            await deleteCourse(id)
            await loadData()
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to delete course')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            <div className="max-w mx-auto bg-white rounded-2xl shadow-xl p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-gray-900">Courses</h2>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Loading...' : 'Create Course'}
                    </button>
                </div>

                {error && <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</div>}
                {isLoading && <div className="mb-4 text-blue-600 text-sm text-center bg-blue-50 p-3 rounded-lg">Loading...</div>}

                {/* Filters */}
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Filter Courses</h3>
                    <div className="grid md:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Grade (Optional)</label>
                            <input
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                placeholder="Filter by Grade"
                                value={filter.grade}
                                onChange={e => setFilter({ ...filter, grade: e.target.value })}
                                type="number"
                                min="1"
                                max="13"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Subject (Optional)</label>
                            <input
                                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                placeholder="Filter by Subject ID"
                                value={filter.subjectId}
                                onChange={e => setFilter({ ...filter, subjectId: e.target.value })}
                                type="number"
                                min="1"
                            />
                        </div>
                        <div className="flex items-end">
                            <button
                                onClick={loadData}
                                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Refreshing...' : 'Refresh'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Courses Table */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Course List</h3>
                    <Table
                        columns={[
                            { key: 'id', label: 'ID' },
                            { key: 'subjectName', label: 'Subject' },
                            { key: 'grade', label: 'Grade' },
                            { key: 'year', label: 'Year' },
                            { key: 'teacherName', label: 'Teacher' },
                            {
                                key: 'actions',
                                label: 'Actions',
                                render: (r) => (
                                    <button
                                        className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                                        onClick={() => handleDeleteCourse(r.id)}
                                        disabled={isLoading}
                                    >
                                        Delete
                                    </button>
                                )
                            }
                        ]}
                        rows={filteredRows}
                    />
                </div>

                {/* Create Course Modal */}
                {showCreateModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-semibold text-gray-900">Create New Course</h3>
                                <button
                                    onClick={() => {
                                        setShowCreateModal(false)
                                        setForm({ subjectId: '', teacherId: '', grade: '', year: new Date().getFullYear() })
                                        setError('')
                                    }}
                                    className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                                >
                                    ×
                                </button>
                            </div>

                            {error && <div className="mb-4 text-red-600 text-sm bg-red-50 p-2 rounded-lg">{error}</div>}

                            <form className="space-y-3" onSubmit={handleCreateCourse}>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Subject *</label>
                                    <ComboBox
                                        options={subjectOptions}
                                        value={form.subjectId}
                                        onChange={v => setForm({ ...form, subjectId: v })}
                                        placeholder="Select a subject"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Teacher *</label>
                                    <ComboBox
                                        options={teacherOptions}
                                        value={form.teacherId}
                                        onChange={v => setForm({ ...form, teacherId: v })}
                                        placeholder="Select a teacher"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Grade (1-13) *</label>
                                    <input
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        placeholder="Enter grade"
                                        value={form.grade}
                                        onChange={e => setForm({ ...form, grade: e.target.value })}
                                        type="number"
                                        min="1"
                                        max="13"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Year *</label>
                                    <input
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        placeholder="Enter year"
                                        value={form.year}
                                        onChange={e => setForm({ ...form, year: e.target.value })}
                                        type="number"
                                        min="2000"
                                        max={new Date().getFullYear() + 1}
                                        required
                                    />
                                </div>
                                <p className="text-xs text-gray-500 mt-2">
                                    * Ensure the Subject exists and Teacher user has role <b>TEACHER</b>.
                                </p>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowCreateModal(false)
                                            setForm({ subjectId: '', teacherId: '', grade: '', year: new Date().getFullYear() })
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
                                        {isLoading ? 'Creating...' : 'Create Course'}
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