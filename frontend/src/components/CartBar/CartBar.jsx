import { useContext } from 'react'
import { useLocation } from 'react-router-dom'
import { ShoppingBag } from 'lucide-react'
import { StoreContext } from '../../context/context'
import { formatPrice } from '../../utils'
import './CartBar.css'

export default function CartBar() {
  const { food_list, cartItems, getTotalcartAmount, openCart } = useContext(StoreContext)
  const { pathname } = useLocation()
  const count = food_list.reduce((sum, item) => sum + (cartItems[item._id] || 0), 0)

  // The cart and checkout pages already show the totals.
  if (!count || ['/cart', '/order', '/verify'].includes(pathname)) return null

  return <aside className="cart-bar" aria-label="Cart summary">
    <div className="wrap">
      <ShoppingBag size={22} />
      <p aria-live="polite">
        <b>{count} {count === 1 ? 'item' : 'items'} · {formatPrice(getTotalcartAmount())}</b>
        <span>Delivery fee extra</span>
      </p>
      <button type="button" onClick={openCart}>View Bag</button>
    </div>
  </aside>
}
