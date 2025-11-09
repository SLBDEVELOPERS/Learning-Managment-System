import { useEffect, useState } from 'react'
import { listUsers, createUser, deleteUser } from '../api/users'
import Table from '../components/Table'

export default function Users() {
    // State Management
    const [rows, setRows] = useState([])
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'STUDENT', grade: '' })

    // Data Fetching
    const loadUsers = async () => {
        try {
            setIsLoading(true)
            const users = await listUsers()
            setRows(users)
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to load users')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        loadUsers()
    }, [])

    // Form Submission
    const handleCreateUser = async (e) => {
        e.preventDefault()
        setError('')

        // Basic validation
        if (!form.name || !form.email || !form.phone || !form.password) {
            setError('Please fill in all required fields')
            return
        }
        if (form.role === 'STUDENT' && (!form.grade || isNaN(form.grade) || form.grade < 1 || form.grade > 13)) {
            setError('Please enter a valid grade between 1 and 13')
            return
        }

        try {
            setIsLoading(true)
            await createUser({ ...form, grade: form.role === 'STUDENT' && form.grade ? +form.grade : null })
            setForm({ name: '', email: '', phone: '', password: '', role: 'STUDENT', grade: '' })
            setShowCreateModal(false)
            await loadUsers()
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to create user')
        } finally {
            setIsLoading(false)
        }
    }

    // Delete User
    const handleDeleteUser = async (id) => {
        try {
            setIsLoading(true)
            await deleteUser(id)
            await loadUsers()
        } catch (ex) {
            setError(ex?.response?.data?.message || 'Failed to delete user')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
            <div className="max-w mx-auto bg-white rounded-2xl shadow-xl p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold text-gray-900">Users</h2>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-2 px-4 rounded-lg font-medium hover:from-blue-600 hover:to-indigo-700 focus:outline-none transition-colors"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Loading...' : 'Create User'}
                    </button>
                </div>
                
                {error && <div className="mb-4 text-red-600 text-sm text-center bg-red-50 p-3 rounded-lg">{error}</div>}
                {isLoading && <div className="mb-4 text-blue-600 text-sm text-center bg-blue-50 p-3 rounded-lg">Loading...</div>}

                {/* User List Table */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">User List</h3>
                    <Table
                        columns={[
                            { key: 'id', label: 'ID' },
                            { key: 'name', label: 'Name' },
                            { key: 'email', label: 'Email' },
                            { key: 'role', label: 'Role' },
                            { key: 'grade', label: 'Grade' },
                            {
                                key: 'actions',
                                label: 'Actions',
                                render: (r) => (
                                    <button
                                        className="text-red-600 hover:text-red-800 font-medium disabled:opacity-50"
                                        onClick={() => handleDeleteUser(r.id)}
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

            {/* Create User Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-semibold text-gray-900">Create New User</h3>
                                <button
                                    onClick={() => {
                                        setShowCreateModal(false)
                                        setForm({ name: '', email: '', phone: '', password: '', role: 'STUDENT', grade: '' })
                                        setError('')
                                    }}
                                    className="text-gray-400 hover:text-gray-600 text-2xl font-bold"
                                >
                                    ×
                                </button>
                            </div>
                            
                            {error && <div className="mb-4 text-red-600 text-sm bg-red-50 p-2 rounded-lg">{error}</div>}
                            
                            <form className="space-y-3" onSubmit={handleCreateUser}>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                                    <input
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                                    <input
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        value={form.email}
                                        onChange={e => setForm({ ...form, email: e.target.value })}
                                        required
                                        type="email"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                                    <input
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        value={form.phone}
                                        onChange={e => setForm({ ...form, phone: e.target.value })}
                                        required
                                        type="tel"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Password *</label>
                                    <input
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        value={form.password}
                                        onChange={e => setForm({ ...form, password: e.target.value })}
                                        required
                                        type="password"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                                    <select
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                        value={form.role}
                                        onChange={e => setForm({ ...form, role: e.target.value })}
                                    >
                                        <option>ADMIN</option>
                                        <option>TEACHER</option>
                                        <option>STUDENT</option>
                                    </select>
                                </div>
                                {form.role === 'STUDENT' && (
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Grade (1-13)</label>
                                        <input
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                                            value={form.grade}
                                            onChange={e => setForm({ ...form, grade: e.target.value })}
                                            type="number"
                                            min="1"
                                            max="13"
                                        />
                                    </div>
                                )}
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowCreateModal(false)
                                            setForm({ name: '', email: '', phone: '', password: '', role: 'STUDENT', grade: '' })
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
                                        {isLoading ? 'Creating...' : 'Create User'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}