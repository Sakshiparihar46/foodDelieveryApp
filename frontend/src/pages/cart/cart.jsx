import { useContext, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, Clock, Leaf, Minus, Plus, ShoppingBag, Sparkles, Trash2 } from 'lucide-react'
import { StoreContext } from '../../context/context'
import { DELIVERY_FEE, formatPrice } from '../../utils'
import '../cart/cart.css'
import '../../components/CartDrawer/CartDrawer.css'

export default function Cart() {
  const {
    url, cartItems, food_list, addToCart, removeFromCart, clearFromCart, getTotalcartAmount,
  } = useContext(StoreContext)
  const navigate = useNavigate()
  const [skipCutlery, setSkipCutlery] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('checkoutPrefs') || '{}')
      return saved.skipCutlery !== false
    } catch {
      return true
    }
  })

  const items = useMemo(
    () => food_list.filter(item => cartItems[item._id] > 0),
    [food_list, cartItems]
  )
  const count = items.reduce((sum, item) => sum + cartItems[item._id], 0)
  const subtotal = getTotalcartAmount()
  const delivery = subtotal === 0 ? 0 : DELIVERY_FEE
  const total = subtotal + delivery

  const suggestions = useMemo(() => {
    const inCartIds = new Set(items.map(i => i._id))
    return food_list.filter(item => item.available !== false && !inCartIds.has(item._id)).slice(0, 4)
  }, [food_list, items])

  function toggleCutlery(checked) {
    setSkipCutlery(checked)
    try {
      localStorage.setItem('checkoutPrefs', JSON.stringify({ skipCutlery: checked }))
    } catch {
      // ignore storage errors
    }
  }

  async function clearBag() {
    for (const item of items) {
      await clearFromCart(item._id)
    }
  }

  function renderSuggestions(title) {
    if (suggestions.length === 0) return null
    return (
      <div className="mr-addons-box">
        <div className="mr-addons-head">
          <h2 style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={18} color="var(--orange)" /> {title}
          </h2>
          <span>1-tap add</span>
        </div>
        <div className="mr-addons-grid">
          {suggestions.map(item => {
            const imgSrc = item.image?.startsWith('http') ? item.image : `${url}/images/${item.image}`
            return (
              <div key={item._id} className="mr-addon-card">
                <img src={imgSrc} alt={item.name} />
                <div className="mr-addon-info">
                  <p>{item.name}</p>
                  <span>{formatPrice(item.price)}</span>
                </div>
                <button type="button" className="mr-addon-add" onClick={() => addToCart(item._id)}>
                  <Plus size={13} /> Add
                </button>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <section className="mr-cart-page">
      <div className="mr-cart-head">
        <div>
          <span className="eyebrow">TOMATO · YOUR SELECTION</span>
          <h1>Your bag <span>({count})</span></h1>
        </div>
        <div className="mr-head-actions">
          {items.length > 0 && (
            <button type="button" className="mr-clear-btn" onClick={clearBag}>
              <Trash2 size={13} /> Clear bag
            </button>
          )}
          <Link className="mr-back-link" to="/">Continue ordering</Link>
        </div>
      </div>

      {items.length === 0 ? (
        <div className="mr-empty-page">
          <div className="maayree-empty-badge">
            <ShoppingBag size={24} />
          </div>
          <h2>Your cart is empty</h2>
          <p>Add a freshly cooked dish from our menu to make your mealtime feel special.</p>
          <button type="button" className="maayree-rose-btn" style={{ marginTop: 22 }} onClick={() => navigate('/')}>
            <span>Browse full menu</span>
            <ArrowRight size={16} />
          </button>
          {suggestions.length > 0 && (
            <div className="mr-empty-picks">
              {renderSuggestions('Popular quick picks')}
            </div>
          )}
        </div>
      ) : (
        <div className="mr-cart-layout">
          <div className="mr-cart-main">
            <div className="mr-cart-items-box">
              {items.map(item => {
                const qty = cartItems[item._id]
                const isAvailable = item.available !== false
                const imgSrc = item.image?.startsWith('http') ? item.image : `${url}/images/${item.image}`
                return (
                  <div key={item._id} className="mr-row">
                    <div className="mr-row-thumb">
                      <img src={imgSrc} alt={item.name} />
                    </div>
                    <div className="mr-row-main">
                      <div className="mr-row-top">
                        <div>
                          <p className="mr-row-title">{item.name}</p>
                          <p className="mr-row-sub">{item.category} · {formatPrice(item.price)} each</p>
                          {!isAvailable && <p className="maayree-unavail-tag">Currently unavailable</p>}
                        </div>
                        <p className="mr-row-price">{formatPrice(item.price * qty)}</p>
                      </div>
                      <div className="mr-row-bottom">
                        <div className="maayree-stepper">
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
                  </div>
                )
              })}
            </div>

            {renderSuggestions('Complete your meal')}
          </div>

          <aside className="mr-summary-card">
            <div className="mr-summary-top">
              <h2>Order summary</h2>
              <span className="mr-eta-pill"><Clock size={13} /> 25–35 mins</span>
            </div>

            <label className="mr-eco-toggle">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <Leaf size={16} color="#166534" />
                Skip plastic cutlery &amp; tissues
              </span>
              <input type="checkbox" checked={skipCutlery} onChange={e => toggleCutlery(e.target.checked)} />
            </label>

            <div className="mr-summary-lines">
              <div className="mr-summary-line">
                <span>Items ({count})</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="mr-summary-line">
                <span>Delivery fee</span>
                <span>{formatPrice(delivery)}</span>
              </div>
              <div className="mr-summary-line total">
                <span>To pay</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <button type="button" className="maayree-rose-btn full" onClick={() => navigate('/order')}>
              <span>Proceed to checkout · {formatPrice(total)}</span>
              <ArrowRight size={17} />
            </button>
          </aside>
        </div>
      )}
    </section>
  )
}
