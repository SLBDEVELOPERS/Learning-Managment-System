import { createContext, useContext, useEffect, useState } from 'react'
import * as Auth from '../api/auth'


const AuthCtx = createContext(null)
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)


    useEffect(() => {
        Auth.me().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false))
    }, [])


    const login = async (email, password) => {
        setError(null)
        const u = await Auth.login({ email, password })
        setUser(u)
        return u
    }
    const register = async (payload) => {
        setError(null)
        const u = await Auth.register(payload)
        return u
    }
    const logout = async () => { await Auth.logout(); setUser(null) }


    return (
        <AuthCtx.Provider value={{ user, loading, error, login, logout, register }}>
            {children}
        </AuthCtx.Provider>
    )
}
export const useAuth = () => useContext(AuthCtx)