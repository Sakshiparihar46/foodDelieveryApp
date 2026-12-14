import { useContext, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ChevronDown, LogOut, Package, ShoppingBag, UserRound, Utensils } from 'lucide-react'
import { StoreContext } from '../../context/context'
import './Navbar.css'

export default function Navbar({ signIn, signUp }) {
  const { cartItems, user, logout, ready } = useContext(StoreContext)
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const count = Object.values(cartItems).reduce((total, quantity) => total + quantity, 0)
  return (
    <header className="masthead">
      <nav className="wrap topnav" aria-label="Main">
        <Link className="brand" to="/"><Utensils strokeWidth={2.6} />Tomato.</Link>
        <button type="button" className="partner-link" onClick={signUp}>Partner with us</button>
        <Link className="bag" to="/cart" aria-label={'Cart, ' + count + ' items'}>
          <ShoppingBag size={21} /><span>Cart</span>{count > 0 && <b>{count}</b>}
        </Link>
        {user ? (
          <div className="profile" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
            onKeyDown={e => { if (e.key === 'Escape') setOpen(false) }}>
            <button className="sign-button" aria-expanded={open} onClick={() => setOpen(!open)}>
              <UserRound size={18} /><span>{user.name.split(' ')[0]}</span><ChevronDown size={16} />
            </button>
            {open && <div className="profile-menu" onClick={() => setOpen(false)}>
              <Link to="/">Order food</Link>
              <Link to="/myorders"><Package size={17} />My orders</Link>
              <button type="button" onClick={signUp}>Partner with us</button>
              <button onClick={() => { logout(); navigate('/') }}><LogOut size={17} />Sign out</button>
            </div>}
          </div>
        ) : <button className="sign-button" disabled={!ready} onClick={signIn}>Sign in</button>}
      </nav>
    </header>
  )
}
