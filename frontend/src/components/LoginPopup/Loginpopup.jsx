import { useContext, useEffect, useRef, useState } from 'react'
import { Eye, EyeOff, X } from 'lucide-react'
import axios from 'axios'
import { StoreContext } from '../../context/context'
import './LoginPopup.css'

const titles = { login: 'Sign in', register: 'Create account', 'link-phone': 'Link your number' }

export default function LoginPopup({ close }) {
  const { url, startSession, cartItems } = useContext(StoreContext)
  const dialog = useRef(null)
  const [mode, setMode] = useState('login')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const modal = dialog.current
    modal.showModal()
    return () => modal.close()
  }, [])

  function switchMode(next) {
    setMode(next)
    setError('')
    setVisible(false)
  }
  async function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      const response = await axios.post(url + '/api/user/' + mode, { ...data, guestCart: cartItems })
      if (!response.data.success) throw new Error()
      startSession(response.data)
      close()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} className="sign-dialog" aria-labelledby="login-title"
      onCancel={e => { e.preventDefault(); if (!busy) close() }}
      onClick={e => { if (e.target === dialog.current && !busy) close() }}>
      <form onSubmit={submit} className="stack">
        <div className="row"><h2 id="login-title">{titles[mode]}</h2>
          <button type="button" disabled={busy} aria-label="Close" onClick={close}><X /></button>
        </div>
        <fieldset className="stack" disabled={busy}>
          {mode === 'register' && <label>Full name<input name="name" autoComplete="name" required maxLength={80} /></label>}
          {mode === 'link-phone' && <>
            <p>Use your previous email and password once to keep your orders and cart.</p>
            <label>Previous email<input type="email" name="email" required autoComplete="email" /></label>
          </>}
          <label>Mobile number
            <span className="input-group"><b>+91</b><input name="phone" type="tel" autoComplete="tel-national" placeholder="10-digit mobile number" required /></span>
          </label>
          <label>Password
            <span className="input-group">
              <input name="password" type={visible ? 'text' : 'password'} minLength={8} required
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'} placeholder="At least 8 characters" />
              <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>
                {visible ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </span>
          </label>
          {mode === 'register' && <label className="terms"><input type="checkbox" required />I agree to the terms of use and privacy policy.</label>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary">{busy ? 'Please wait…' : titles[mode]}</button>
          {mode === 'login' ? <>
            <p>New to Tomato? <button type="button" className="text-btn" onClick={() => switchMode('register')}>Create account</button></p>
            <button type="button" className="text-btn" onClick={() => switchMode('link-phone')}>Link an existing email account</button>
          </> : <button type="button" className="text-btn" onClick={() => switchMode('login')}>Back to sign in</button>}
        </fieldset>
      </form>
    </dialog>
  )
}
