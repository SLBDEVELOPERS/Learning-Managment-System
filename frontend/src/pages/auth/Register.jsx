import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import FormField from '../../components/FormField'


export default function Register() {
    const { register } = useAuth()
    const nav = useNavigate()
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'STUDENT', grade: '' })
    const [err, setErr] = useState('')


    const submit = async (e) => {
        e.preventDefault(); setErr('')
        try {
            const payload = { ...form, grade: form.role === 'STUDENT' && form.grade ? +form.grade : null }
            await register(payload)
            alert('Registered! Now login.')
            nav('/login')
        } catch (ex) { setErr(ex?.response?.data?.message || 'Registration failed') }
    }


    return (
        <div className="max-w-md mx-auto card">
            <div className="card-body">
                <h2 className="text-xl font-semibold mb-4">Register</h2>
                {err && <div className="mb-3 text-red-600 text-sm">{err}</div>}
                <form onSubmit={submit} className="space-y-3">
                    <FormField label="Name"><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></FormField>
                    <FormField label="Email"><input className="input" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></FormField>
                    <FormField label="Phone"><input className="input" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></FormField>
                    <FormField label="Password"><input type="password" className="input" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></FormField>
                    <FormField label="Role">
                        <select className="select" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
                            <option>ADMIN</option><option>TEACHER</option><option>STUDENT</option>
                        </select>
                    </FormField>
                    {form.role === 'STUDENT' && (
                        <FormField label="Grade (1-13)"><input className="input" value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })} /></FormField>
                    )}
                    <button className="btn w-full">Register</button>
                </form>
            </div>
        </div>
    )
}