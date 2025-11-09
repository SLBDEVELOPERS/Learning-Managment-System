import { useEffect, useState } from 'react'
import { listSubjects, createSubject, deleteSubject } from '../api/subjects'
import Table from '../components/Table'

export default function Subjects() {
    // State Management
    const [rows, setRows] = useState([])
    const [name, setName] = useState('')
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showCreateModal, setShowCreateModal] = useState(false)

    // Data Fetching
    const loadSubjects = async () => {
        try {
            setIsLoading(true)
            const subjects = await listSubjects()
            setRows(subjects)
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to load subjects')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadSubjects()
    }, [])

    // Form Submission
    const handleCreateSubject = async (e) => {
        e.preventDefault()
        setError('')

        if (!name.trim()) {
            setError('Subject name is required')
            return
        }

        try {
            setIsLoading(true)
            await createSubject({ name })
            setName('')
            setShowCreateModal(false)
            await loadSubjects()
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to create subject')
        } finally {
            setIsLoading(false)
        }
    }

    // Delete Subject
    const handleDeleteSubject = async (id) => {
        try {
            setIsLoading(true)
            await deleteSubject(id)
            await loadSubjects()
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to delete subject')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            <div className="max-w mx-auto bg-white rounded-2xl shadow-xl p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-gray-900">Subjects</h2>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none disabled:opacity-50 transition-colors"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Loading...' : 'Create Subject'}
                    </button>
                </div>

                {error && <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</div>}
                {isLoading && <div className="mb-4 text-blue-600 text-sm text-center bg-blue-50 p-3 rounded-lg">Loading...</div>}

                {/* Subject List Table */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Subject List</h3>
                    <Table
                        columns={[
                            { key: 'id', label: 'ID' },
                            { key: 'name', label: 'Name' },
                            {
                                key: 'actions',
                                label: 'Actions',
                                render: (r) => (
                                    <button
                                        className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                                        onClick={() => handleDeleteSubject(r.id)}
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
            </div>

            {/* Create Subject Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-semibold text-gray-900">Create New Subject</h3>
                            <button
                                onClick={() => {
                                    setShowCreateModal(false)
                                    setName('')
                                    setError('')
                                }}
                                className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                            >
                                ×
                            </button>
                        </div>

                        {error && <div className="mb-4 text-red-600 text-sm bg-red-50 p-2 rounded-lg">{error}</div>}

                        <form className="space-y-3" onSubmit={handleCreateSubject}>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Subject Name *</label>
                                <input
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="Enter subject name"
                                    required
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowCreateModal(false)
                                        setName('')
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
                                    {isLoading ? 'Creating...' : 'Create Subject'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}