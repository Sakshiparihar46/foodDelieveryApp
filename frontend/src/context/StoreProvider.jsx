import { useCallback, useEffect, useState } from 'react'
import axios from 'axios'
import { StoreContext } from './context'

const url = import.meta.env.VITE_API_URL || (
  import.meta.env.DEV ? 'http://127.0.0.1:3000' : 'https://fooddelieveryapp-s1jk.onrender.com'
)

export default function StoreProvider({ children }) {
  const [food_list, setFoodList] = useState([])
  const [menuState, setMenuState] = useState('loading')
  const [cartItems, setCartItems] = useState({})
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)
  const [token, setToken] = useState(() => localStorage.getItem('token') || '')
  const [address, setAddress] = useState(() => localStorage.getItem('deliveryAddress') || '')
  const [cartOpen, setCartOpen] = useState(false)
  const [error, setError] = useState('')

  function saveAddress(value) {
    setAddress(value)
    localStorage.setItem('deliveryAddress', value)
  }
  function logout() {
    localStorage.removeItem('token')
    setToken('')
    setUser(null)
    setCartItems({})
    setAddress('')
    localStorage.removeItem('deliveryAddress')
  }
  function startSession(data) {
    localStorage.setItem('token', data.token)
    setToken(data.token)
    setUser(data.user)
    setCartItems(data.cartData || {})
  }

  const reloadMenu = useCallback(async () => {
    try {
      const { data } = await axios.get(url + '/api/food/list')
      if (!data.success) throw new Error()
      setFoodList(data.data)
      setMenuState('ready')
    } catch {
      setMenuState('error')
    }
  }, [])

  useEffect(() => {
    let active = true
    async function restore() {
      const saved = localStorage.getItem('token')
      try {
        if (!saved) return
        const { data } = await axios.get(url + '/api/user/me', { headers: { token: saved } })
        if (active && saved === localStorage.getItem('token')) {
          setUser(data.user)
          setCartItems(data.cartData || {})
        }
      } catch (err) {
        if (active && err.response?.status === 401) logout()
      } finally {
        if (active) setReady(true)
      }
    }
    restore()
    reloadMenu()
    const syncOnVisible = () => {
      if (!document.hidden) reloadMenu()
    }
    window.addEventListener('focus', reloadMenu)
    document.addEventListener('visibilitychange', syncOnVisible)
    return () => {
      active = false
      window.removeEventListener('focus', reloadMenu)
      document.removeEventListener('visibilitychange', syncOnVisible)
    }
  }, [reloadMenu])

  const cart = food_list.filter(item => cartItems[item._id] > 0)
  const getTotalcartAmount = () => cart.reduce((sum, item) => sum + item.price * cartItems[item._id], 0)
  async function changeCart(itemId, delta) {
    if (delta > 0) {
      const dish = food_list.find(item => item._id === itemId)
      if (dish && dish.available === false) {
        setError('This dish is currently unavailable.')
        return
      }
    }
    setCartItems(prev => ({ ...prev, [itemId]: Math.max(0, (prev[itemId] || 0) + delta) }))
    if (!token) return
    try {
      const action = delta > 0 ? 'add' : 'remove'
      const { data } = await axios.post(url + '/api/cart/' + action, { itemId }, { headers: { token } })
      if (!data.success) throw new Error()
    } catch {
      setCartItems(prev => ({ ...prev, [itemId]: Math.max(0, prev[itemId] - delta) }))
      setError('Could not update your cart. Please try again.')
    }
  }

  async function clearFromCart(itemId) {
    const previous = cartItems[itemId] || 0
    if (!previous) return
    setCartItems(prev => ({ ...prev, [itemId]: 0 }))
    if (!token) return
    try {
      const { data } = await axios.post(url + '/api/cart/remove', { itemId, all: true }, { headers: { token } })
      if (!data.success) throw new Error()
    } catch {
      setCartItems(prev => ({ ...prev, [itemId]: previous }))
      setError('Could not remove item from your cart. Please try again.')
    }
  }

  return (
    <StoreContext.Provider value={{
      url, user, token, ready, startSession, logout, setUser, address, saveAddress,
      food_list, menuState, reloadMenu, cartItems, setCartItems, getTotalcartAmount,
      cartOpen, openCart: () => setCartOpen(true), closeCart: () => setCartOpen(false),
      addToCart: id => changeCart(id, 1), removeFromCart: id => changeCart(id, -1), clearFromCart,
    }}>
      {children}
      {error && <button className="snack" role="alert" onClick={() => setError('')}>{error} ×</button>}
    </StoreContext.Provider>
  )
}
