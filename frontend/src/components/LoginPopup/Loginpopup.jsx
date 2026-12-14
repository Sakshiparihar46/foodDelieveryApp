import { useContext, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import axios from 'axios'
import { StoreContext } from '../../context/context'
import './LoginPopup.css'

export default function LoginPopup({ close }) {
  const { url, startSession, cartItems } = useContext(StoreContext)
  const dialog = useRef(null)
  const [linking, setLinking] = useState(false)
  const [sent, setSent] = useState(null) // request details once an OTP is on its way
  const [wait, setWait] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const modal = dialog.current
    modal.showModal()
    return () => modal.close()
  }, [])
  useEffect(() => {
    if (!wait) return
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  async function send(action) {
    setBusy(true)
    setError('')
    try {
      await action()
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to connect. Please try again.')
    } finally {
      setBusy(false)
    }
  }
  async function requestOtp(details) {
    const { data } = await axios.post(url + '/api/user/otp/request', details)
    setSent({ ...details, isNewUser: data.isNewUser })
    setWait(30)
  }
  function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    send(async () => {
      if (!sent) return requestOtp(data)
      const response = await axios.post(url + '/api/user/otp/verify', { ...data, phone: sent.phone, guestCart: cartItems })
      startSession(response.data)
      close()
    })
  }
  function back(toLinking) {
    setSent(null)
    setLinking(toLinking)
    setError('')
  }

  const title = sent ? 'Enter OTP' : linking ? 'Link your number' : 'Sign in'
  return (
    <dialog ref={dialog} className="sign-dialog" aria-labelledby="login-title"
      onCancel={e => { e.preventDefault(); if (!busy) close() }}
      onClick={e => { if (e.target === dialog.current && !busy) close() }}>
      <form onSubmit={submit} className="stack" key={sent ? 'code' : 'phone'}>
        <div className="row"><h2 id="login-title">{title}</h2>
          <button type="button" disabled={busy} aria-label="Close" onClick={close}><X /></button>
        </div>
        <fieldset className="stack" disabled={busy}>
          {!sent ? <>
            {linking && <>
              <p>Use your previous email and password once to keep your orders and cart.</p>
              <label>Previous email<input type="email" name="email" required autoComplete="email" /></label>
              <label>Previous password<input type="password" name="password" required autoComplete="current-password" /></label>
            </>}
            <label>Mobile number
              <span className="input-group"><b>+91</b><input name="phone" type="tel" autoComplete="tel-national" placeholder="10-digit mobile number" required /></span>
            </label>
          </> : <>
            <p>OTP for +91 {sent.phone}. It is valid for 5 minutes.</p>
            {sent.isNewUser && <label>Full name<input name="name" autoComplete="name" required maxLength={80} /></label>}
            <label>6-digit OTP<input className="otp" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="\d{6}" maxLength={6} required autoFocus /></label>
            {sent.isNewUser && <label className="terms"><input type="checkbox" required />I agree to the terms of use and privacy policy.</label>}
          </>}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary">{busy ? 'Please wait…' : sent ? 'Verify and continue' : 'Send OTP'}</button>
          {sent ? <>
            <button type="button" className="text-btn" disabled={wait > 0} onClick={() => send(() => requestOtp(sent))}>
              {wait ? 'Resend OTP in ' + wait + 's' : 'Resend OTP'}
            </button>
            <button type="button" className="text-btn" onClick={() => back(linking)}>Change number</button>
          </> : <button type="button" className="text-btn" onClick={() => back(!linking)}>
            {linking ? 'Back to sign in' : 'Link an existing email account'}
          </button>}
        </fieldset>
      </form>
    </dialog>
  )
}
