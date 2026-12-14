import { useContext, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, Minus, PackageSearch, Plus, ShoppingBag, Trash2, X } from 'lucide-react'
import { StoreContext } from '../../context/context'
import { formatPrice } from '../../utils'
import './CartDrawer.css'

export default function CartDrawer() {
  const {
    url, food_list, cartItems, getTotalcartAmount,
    addToCart, removeFromCart, clearFromCart, cartOpen, closeCart,
  } = useContext(StoreContext)
  const navigate = useNavigate()

  useEffect(() => {
    if (!cartOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = event => {
      if (event.key === 'Escape') closeCart()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [cartOpen, closeCart])

  const items = food_list.filter(item => cartItems[item._id] > 0)
  const count = items.reduce((sum, item) => sum + cartItems[item._id], 0)
  const subtotal = getTotalcartAmount()

  function goTo(path) {
    closeCart()
    navigate(path)
  }

  return (
    <div className={`maayree-cart-root ${cartOpen ? 'open' : ''}`} aria-hidden={!cartOpen}>
      <button
        type="button"
        className="maayree-cart-backdrop"
        aria-label="Close cart drawer"
        onClick={closeCart}
      />

      <aside className="maayree-cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
        <header className="maayree-cart-header">
          <div>
            <span className="maayree-cart-eyebrow">TOMATO · YOUR SELECTION</span>
            <h2 id="cart-drawer-title" className="maayree-cart-title">
              Your bag <span className="maayree-cart-count">({count})</span>
            </h2>
          </div>
          <button type="button" className="maayree-cart-close" aria-label="Close bag" onClick={closeCart}>
            <X size={19} />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="maayree-cart-empty">
            <div className="maayree-empty-badge">
              <ShoppingBag size={23} />
            </div>
            <h3>Your cart is empty</h3>
            <p>Add a freshly cooked dish from our menu to make your mealtime feel special.</p>
            <button type="button" className="maayree-rose-btn" onClick={() => goTo('/')}>
              <span>Continue ordering</span>
              <ArrowRight size={16} />
            </button>
          </div>
        ) : (
          <>
            <div className="maayree-cart-body">
              <ul className="maayree-cart-list">
                {items.map(item => {
                  const qty = cartItems[item._id]
                  const isAvailable = item.available !== false
                  const imgSrc = item.image?.startsWith('http') ? item.image : `${url}/images/${item.image}`
                  return (
                    <li key={item._id} className="maayree-cart-item">
                      <div className="maayree-cart-thumb">
                        <img src={imgSrc} alt={item.name} />
                      </div>

                      <div className="maayree-cart-info">
                        <div className="maayree-cart-top">
                          <div>
                            <p className="maayree-cart-name">{item.name}</p>
                            <p className="maayree-cart-meta">{item.category} · {formatPrice(item.price)}</p>
                            {!isAvailable && <p className="maayree-unavail-tag">Currently unavailable</p>}
                          </div>
                          <p className="maayree-cart-line-total">{formatPrice(item.price * qty)}</p>
                        </div>

                        <div className="maayree-cart-controls">
                          <div className="maayree-stepper" aria-label={`Quantity for ${item.name}`}>
                            <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => removeFromCart(item._id)}>
                              <Minus size={14} />
                            </button>
                            <span>{qty}</span>
                            <button type="button" disabled={!isAvailable} aria-label={`Increase ${item.name}`} onClick={() => addToCart(item._id)}>
                              <Plus size={14} />
                            </button>
                          </div>

                          <button type="button" className="maayree-remove-btn" onClick={() => clearFromCart(item._id)}>
                            <Trash2 size={14} />
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>

            <footer className="maayree-cart-footer">
              <div className="maayree-subtotal-row">
                <span>Subtotal</span>
                <strong>{formatPrice(subtotal)}</strong>
              </div>
              <p className="maayree-footer-note">
                Delivery fee is calculated at checkout.
              </p>
              <button type="button" className="maayree-rose-btn full" onClick={() => goTo('/order')}>
                <span>Proceed to checkout</span>
                <ArrowRight size={17} />
              </button>
              <div className="maayree-secondary-links">
                <button type="button" onClick={() => goTo('/cart')}>View cart</button>
                <button type="button" onClick={() => goTo('/myorders')}>
                  <PackageSearch size={15} />
                  <span>My orders</span>
                </button>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  )
}
