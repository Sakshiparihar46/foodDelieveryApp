import { useContext, useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { StoreContext } from './context/context'
import Navbar from './components/navbar/Navbar'
import Home from './pages/home/home'
import Cart from './pages/cart/cart'
import PlaceOrder from './pages/placeOrder/placeOrder'
import Footer from './components/Footer/footer'
import CartBar from './components/CartBar/CartBar'
import CartDrawer from './components/CartDrawer/CartDrawer'
import LoginPopup from './components/LoginPopup/Loginpopup'
import Verify from './pages/verify/verify'
import MyOrders from './pages/myorders/myorders'
import Partners from './pages/partners/Partners'

export default function App() {
  const { user, ready } = useContext(StoreContext)
  const [authMode, setAuthMode] = useState(null)
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const signIn = () => setAuthMode('Sign in')
  const signUp = () => setAuthMode('Sign Up')
  const accountPage = page => {
    if (!ready) return <p className="notice">Loading your account…</p>
    return user ? page : <section className="notice"><button className="primary" onClick={signIn}>Sign in to continue</button></section>
  }
  return (
    <>
      {authMode && <LoginPopup initialState={authMode} close={() => setAuthMode(null)} />}
      <CartDrawer />
      <Navbar signIn={signIn} />
      <main className={pathname === '/' || pathname === '/partner' ? 'home' : 'wrap inner-page'}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={accountPage(<PlaceOrder />)} />
          <Route path="/verify" element={<Verify />} />
          <Route path="/myorders" element={accountPage(<MyOrders />)} />
          <Route path="/partner" element={<Partners signUp={signUp} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <CartBar />
      <Footer />
    </>
  )
}
