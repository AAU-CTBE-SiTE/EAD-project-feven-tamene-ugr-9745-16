import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const storedAuth = sessionStorage.getItem('hoventra_auth')

  if (storedAuth) {
    try {
      const auth = JSON.parse(storedAuth)

      if (auth.token) {
        config.headers.Authorization =
          `${auth.tokenType || 'Bearer'} ${auth.token}`
      }
    } catch {
      sessionStorage.removeItem('hoventra_auth')
    }
  }

  return config
})

export default api