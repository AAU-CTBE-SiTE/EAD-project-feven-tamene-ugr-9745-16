import { useState } from 'react'
import api from '../services/api'
import AuthContext from './AppContext'

function getStoredAuth() {
  try {
    const stored = sessionStorage.getItem('hoventra_auth')

    if (!stored) return null

    const auth = JSON.parse(stored)

    if (!auth.token || !auth.user) return null

    return auth
  } catch {
    sessionStorage.removeItem('hoventra_auth')
    return null
  }
}

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(getStoredAuth)

  const login = async ({ email, password }) => {
    const response = await api.post('/api/auth/login', {
      email,
      password,
    })

    const data = response.data

    if (!data?.token) {
      throw new Error('Login response did not include a token.')
    }

    const newAuth = {
      token: data.token,
      tokenType: data.tokenType || 'Bearer',
      roles: data.roles || [],
      departmentId: data.departmentId ?? null,
      user: {
        userId: data.userId,
        fullName: data.fullName,
        email: data.email,
        roles: data.roles || [],
        departmentId: data.departmentId ?? null,
      },
    }

    sessionStorage.setItem('hoventra_auth', JSON.stringify(newAuth))
    setAuth(newAuth)

    return newAuth.user
  }

  const logout = () => {
    sessionStorage.removeItem('hoventra_auth')
    setAuth(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user || null,
        isAuthenticated: Boolean(auth?.token),
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

