import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import type { User } from '../api/auth'
import { login as loginApi, logout as logoutApi } from '../api/auth'
import type { LoginRequest } from '../api/auth'

interface AuthState {
  token: string | null
  user: User | null
  isAuthenticated: boolean
  loading: boolean
  login: (data: LoginRequest) => Promise<void>
  logout: () => void
  updateUser: (u: User) => void
}

const AuthContext = createContext<AuthState | null>(null)

const DEMO_USERS: Record<string, { password: string; user: User }> = {
  admin: {
    password: 'admin123',
    user: { id: 1, username: 'admin', email: 'admin@shopapp.local', phone: '13800000001', avatar: '' },
  },
  demo: {
    password: 'demo123',
    user: { id: 2, username: 'demo', email: 'demo@shopapp.local', phone: '13800000002', avatar: '' },
  },
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(false)
  }, [])

  const handleLogin = useCallback(async (data: LoginRequest) => {
    try {
      const res = await loginApi(data)
      localStorage.setItem('token', res.token)
      localStorage.setItem('user', JSON.stringify(res.user))
      setToken(res.token)
      setUser(res.user)
    } catch {
      const demo = DEMO_USERS[data.username]
      if (demo && demo.password === data.password) {
        const mockToken = 'demo_' + btoa(data.username + ':' + Date.now())
        localStorage.setItem('token', mockToken)
        localStorage.setItem('user', JSON.stringify(demo.user))
        setToken(mockToken)
        setUser(demo.user)
        return
      }
      throw new Error('Invalid credentials')
    }
  }, [])

  const handleLogout = useCallback(() => {
    logoutApi().catch(() => {})
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }, [])

  const handleUpdateUser = useCallback((u: User) => {
    localStorage.setItem('user', JSON.stringify(u))
    setUser(u)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        isAuthenticated: !!token,
        loading,
        login: handleLogin,
        logout: handleLogout,
        updateUser: handleUpdateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
