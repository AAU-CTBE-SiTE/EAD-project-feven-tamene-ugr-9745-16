import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import './LoginPage.css'


const CURRENT_YEAR = new Date().getFullYear()
function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    try {
      setLoading(true)

      await login({
        email: email.trim(),
        password,
      })

      navigate('/dashboard', { replace: true })
    } catch (err) {
      if (err.response?.status === 401) {
        setError('Incorrect email or password.')
      } else if (err.response?.status === 400) {
        setError('Please check your login information.')
      } else if (!err.response) {
        setError(
          'Unable to connect to HOVENTRA. Please check that the backend services are running.'
        )
      } else {
        setError('Login failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="brand-content">
          <div className="brand-logo">H</div>

          <p className="brand-name">HOVENTRA</p>
          <p className="brand-subtitle">
            HOTEL PROCUREMENT & MANAGEMENT
          </p>

          <div className="brand-message">
            <h1>Smarter procurement.<br />Better management.</h1>
            <p>
              A centralized platform for managing hotel
              suppliers, inventory and procurement operations.
            </p>
          </div>

          <p className="brand-footer">
            Simplifying hotel operations.
          </p>
        </div>
      </section>

      <section className="login-form-section">
        <div className="login-card">
          <div className="mobile-brand">HOVENTRA</div>

          <div className="login-heading">
            <p className="login-eyebrow">WELCOME BACK</p>
            <h2>Sign in to your account</h2>
            <p>
              Enter your credentials to access your workspace.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="username"
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="login-security">
            Secure access to your hotel management workspace.
          </p>

          <p className="login-copyright">
            © {CURRENT_YEAR} HOVENTRA. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  )
}

export default LoginPage