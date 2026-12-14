import { useState } from 'react'
import axios from 'axios'
import { assets } from '../../assets/assets.js'
import './AdminLogin.css'

export default function AdminLogin({ url, onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await axios.post(`${url}/api/admin/login`, { email, password })
      if (!data.success || !data.token) {
        setError(data.message || 'Could not sign in.')
        return
      }
      onLogin(data.token, data.admin)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect to server.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="admin-login-wrap">
      <form className="admin-login-card" onSubmit={handleSubmit}>
        <img className="admin-login-logo" src={assets.logo} alt="Tomato Admin" />
        <h1>Admin Portal</h1>
        <p className="admin-login-sub">Sign in to manage dishes, orders, and partner applications.</p>

        <label className="admin-field">
          <span>Admin email</span>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="admin@tomato.in"
            autoComplete="email"
            required
          />
        </label>

        <label className="admin-field">
          <span>Password</span>
          <div className="admin-pass-row">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter admin password"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              className="admin-pass-toggle"
              onClick={() => setShowPassword(v => !v)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
        </label>

        {error && <p className="admin-login-error" role="alert">{error}</p>}

        <button type="submit" className="admin-login-btn" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in to Admin'}
        </button>
      </form>
    </div>
  )
}
