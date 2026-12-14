import { useContext, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Package, ShoppingBag, Store, Utensils } from 'lucide-react'
import { StoreContext } from '../../context/context'
import './Navbar.css'

function formatDisplayName(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'U'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export default function Navbar({ signIn }) {
  const { cartItems, user, logout, ready, openCart } = useContext(StoreContext)
  const [open, setOpen] = useState(false)
  const profileRef = useRef(null)
  const navigate = useNavigate()
  const count = Object.values(cartItems).reduce((total, quantity) => total + quantity, 0)

  useEffect(() => {
    function handleOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    function handleEsc(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [])

  const displayName = formatDisplayName(user?.name || 'User')
  const firstName = displayName.split(' ')[0]
  const initials = getInitials(displayName)

  return (
    <header className="masthead">
      <nav className="wrap topnav" aria-label="Main">
        <Link className="brand" to="/"><Utensils strokeWidth={2.6} />Tomato.</Link>
        <Link className="partner-link" to="/partner">Partner with us</Link>
        <button type="button" className="bag" onClick={openCart} aria-label={'Cart, ' + count + ' items'}>
          <ShoppingBag size={21} /><span>Cart</span>{count > 0 && <b>{count}</b>}
        </button>
        {user ? (
          <div className="profile" ref={profileRef}>
            <button
              type="button"
              className={`profile-pill ${open ? 'open' : ''}`}
              aria-expanded={open}
              onClick={() => setOpen(v => !v)}
            >
              <span className="profile-avatar" aria-hidden="true">{initials}</span>
              <span className="profile-name">{firstName}</span>
              <ChevronDown size={15} className={`profile-chev ${open ? 'rotated' : ''}`} />
            </button>
            {open && (
              <div className="profile-menu" onClick={() => setOpen(false)}>
                <div className="profile-card-head">
                  <span className="profile-avatar large" aria-hidden="true">{initials}</span>
                  <div className="profile-card-meta">
                    <strong>{displayName}</strong>
                    <small>{user.email || user.phone || 'Tomato Member'}</small>
                  </div>
                </div>
                <div className="profile-divider" />
                <Link to="/"><Utensils size={16} />Order food</Link>
                <Link to="/myorders"><Package size={16} />My orders</Link>
                <Link to="/partner"><Store size={16} />Partner with us</Link>
                <div className="profile-divider" />
                <button type="button" className="profile-signout" onClick={() => { logout(); navigate('/') }}>
                  <LogOut size={16} />Sign out
                </button>
              </div>
            )}
          </div>
        ) : (
          <button type="button" className="sign-button" disabled={!ready} onClick={signIn}>Sign in</button>
        )}
      </nav>
    </header>
  )
}
