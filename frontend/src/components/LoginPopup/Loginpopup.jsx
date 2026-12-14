import { useContext, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import axios from 'axios'
import { StoreContext } from '../../context/context'
import './LoginPopup.css'

export default function LoginPopup({ close, initialState = 'Sign in' }) {
  const { url, startSession, cartItems } = useContext(StoreContext)
  const dialog = useRef(null)
  const [currState, setCurrState] = useState(initialState)
  const [data, setData] = useState({ name: '', email: '', password: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const modal = dialog.current
    modal.showModal()
    return () => modal.close()
  }, [])

  useEffect(() => {
    setCurrState(initialState)
    setError('')
  }, [initialState])

  function onChangeHandler(event) {
    const { name, value } = event.target
    setData(prev => ({ ...prev, [name]: value }))
  }

  function switchMode(nextState) {
    setCurrState(nextState)
    setError('')
  }

  async function onSubmit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const endpoint = currState === 'Sign in' ? '/api/user/login' : '/api/user/register'
      const payload = currState === 'Sign in'
        ? { email: data.email, password: data.password, guestCart: cartItems }
        : { ...data, guestCart: cartItems }
      const response = await axios.post(url + endpoint, payload)
      if (!response.data.success) {
        setError(response.data.message || 'Please check your details and try again.')
        return
      }
      startSession(response.data)
      close()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const isSignUp = currState === 'Sign Up'

  return (
    <dialog ref={dialog} className="sign-dialog" aria-labelledby="login-title"
      onCancel={e => { e.preventDefault(); if (!busy) close() }}
      onClick={e => { if (e.target === dialog.current && !busy) close() }}>
      <form onSubmit={onSubmit} className="stack">
        <div className="row">
          <h2 id="login-title">{currState}</h2>
          <button type="button" disabled={busy} aria-label="Close" onClick={close}><X /></button>
        </div>
        <fieldset className="stack" disabled={busy}>
          {isSignUp && (
            <label>Your name
              <input name="name" type="text" value={data.name} onChange={onChangeHandler} placeholder="Your name" autoComplete="name" maxLength={80} required />
            </label>
          )}
          <label>Your email
            <input name="email" type="email" value={data.email} onChange={onChangeHandler} placeholder="Your email" autoComplete="email" required />
          </label>
          <label>Password
            <input name="password" type="password" value={data.password} onChange={onChangeHandler} placeholder="Password" autoComplete={isSignUp ? 'new-password' : 'current-password'} minLength={isSignUp ? 8 : undefined} required />
          </label>
          <label className="terms">
            <input type="checkbox" required />
            <span>By continuing, I agree to the terms of use &amp; privacy policy.</span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="primary">
            {busy ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
          </button>
          {isSignUp ? (
            <p className="switch-auth">
              Already have an account?{' '}
              <button type="button" className="text-btn" onClick={() => switchMode('Sign in')}>Sign in here</button>
            </p>
          ) : (
            <p className="switch-auth">
              Create a new account?{' '}
              <button type="button" className="text-btn" onClick={() => switchMode('Sign Up')}>Click here</button>
            </p>
          )}
        </fieldset>
      </form>
    </dialog>
  )
}
