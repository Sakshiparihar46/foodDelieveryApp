import { useContext, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import {
  ArrowRight, Banknote, Briefcase, ChevronDown, ChevronUp, Clock,
  CreditCard, Home, Leaf, MapPin, Minus, Plus, ShieldCheck, ShoppingBag
} from 'lucide-react'
import { StoreContext } from '../../context/context.jsx'
import { DELIVERY_FEE, formatPrice } from '../../utils'
import './placeorder.css'

const ADDRESS_TYPES = [
  { id: 'Home', label: 'Home', icon: Home },
  { id: 'Work', label: 'Work', icon: Briefcase },
  { id: 'Other', label: 'Other', icon: MapPin },
]

const DELIVERY_NOTES = [
  'Leave at door',
  'Call on arrival',
  "Don't ring doorbell",
  'Hand it to me',
]

export default function PlaceOrder() {
  const {
    getTotalcartAmount, token, food_list, cartItems, setCartItems,
    addToCart, removeFromCart, url, user, address, saveAddress,
  } = useContext(StoreContext)
  const navigate = useNavigate()

  const [savedAddresses, setSavedAddresses] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('savedAddresses') || '[]')
    } catch {
      return []
    }
  })

  const nameParts = (user?.name || '').trim().split(/\s+/)
  const [data, setData] = useState({
    firstName: nameParts[0] || '',
    lastName: nameParts.slice(1).join(' ') || '',
    email: user?.email || '',
    street: address || '',
    city: '',
    state: '',
    pincode: '',
    country: 'India',
    phone: user?.phone?.replace(/^\+91/, '') || '',
    addressType: 'Home',
    deliveryNote: '',
  })

  const [saveForLater, setSaveForLater] = useState(true)
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [skipCutlery, setSkipCutlery] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('checkoutPrefs') || '{}')
      return saved.skipCutlery !== false
    } catch {
      return true
    }
  })
  const [showItems, setShowItems] = useState(true)
  const [activeSavedIdx, setActiveSavedIdx] = useState(-1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const itemsInBag = useMemo(
    () => food_list.filter(item => cartItems[item._id] > 0),
    [food_list, cartItems]
  )
  const itemCount = itemsInBag.reduce((sum, item) => sum + cartItems[item._id], 0)
  const subtotal = getTotalcartAmount()
  const delivery = subtotal === 0 ? 0 : DELIVERY_FEE
  const total = subtotal + delivery

  const completedCount = useMemo(() => {
    const required = [
      data.firstName.trim(),
      data.lastName.trim(),
      data.street.trim(),
      data.city.trim(),
      data.state.trim(),
      data.pincode.trim(),
      data.country.trim(),
      data.phone.trim(),
    ]
    return required.filter(Boolean).length
  }, [data])

  function onChangeHandler(event) {
    const { name, value } = event.target
    setActiveSavedIdx(-1)
    setData(prev => ({ ...prev, [name]: value }))
  }

  function applySavedAddress(saved, idx) {
    setActiveSavedIdx(idx)
    setData(prev => ({ ...prev, ...saved }))
    setError('')
  }

  function toggleNote(note) {
    setData(prev => ({
      ...prev,
      deliveryNote: prev.deliveryNote === note ? '' : note,
    }))
  }

  async function placeOrder(event) {
    event.preventDefault()
    if (itemsInBag.length === 0) {
      setError('Your bag is empty. Add at least one dish before checkout.')
      return
    }
    setBusy(true)
    setError('')

    try {
      if (data.street.trim()) saveAddress(data.street.trim())

      if (saveForLater) {
        const entry = {
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          email: data.email.trim(),
          street: data.street.trim(),
          city: data.city.trim(),
          state: data.state.trim(),
          pincode: data.pincode.trim(),
          country: data.country.trim(),
          phone: data.phone.trim(),
          addressType: data.addressType,
        }
        const filtered = savedAddresses.filter(
          item => !(item.street === entry.street && item.pincode === entry.pincode)
        )
        const nextSaved = [entry, ...filtered].slice(0, 3)
        setSavedAddresses(nextSaved)
        localStorage.setItem('savedAddresses', JSON.stringify(nextSaved))
      }

      const orderItems = itemsInBag.map(item => ({
        ...item,
        quantity: cartItems[item._id],
      }))

      const orderData = {
        address: { ...data, skipCutlery },
        items: orderItems,
        amount: total,
        paymentMethod,
      }

      const response = await axios.post(url + '/api/order/place', orderData, { headers: { token } })
      if (response.data.success && response.data.cod) {
        setCartItems({})
        navigate('/myorders')
      } else if (response.data.success && response.data.session_url) {
        window.location.replace(response.data.session_url)
      } else {
        setError(response.data.message || 'Could not start payment session. Please try again.')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="checkout-page">
      <div className="checkout-header">
        <div>
          <span className="checkout-eyebrow">TOMATO · CHECKOUT</span>
          <h1>Confirm delivery &amp; payment</h1>
        </div>
        <span className="checkout-eta">
          <Clock size={16} /> Estimated delivery: 25–35 mins
        </span>
      </div>

      <form onSubmit={placeOrder} className="place-order">
        <div className="checkout-card">
          <div className="checkout-card-head">
            <h2>Delivery Information</h2>
            <span className="checkout-step-pill">{completedCount}/8 fields filled</span>
          </div>

          {savedAddresses.length > 0 && (
            <div className="saved-addresses" aria-label="Saved addresses">
              {savedAddresses.map((saved, idx) => (
                <button
                  key={`${saved.street}-${saved.pincode}-${idx}`}
                  type="button"
                  className={`saved-chip ${activeSavedIdx === idx ? 'active' : ''}`}
                  onClick={() => applySavedAddress(saved, idx)}
                >
                  <MapPin size={13} />
                  <span>{saved.addressType || 'Saved'}: {saved.street.slice(0, 22)}{saved.street.length > 22 ? '…' : ''}</span>
                </button>
              ))}
            </div>
          )}

          <div className="addr-type-row" role="group" aria-label="Address label">
            {ADDRESS_TYPES.map(item => (
              <button
                key={item.id}
                type="button"
                className={`addr-type-btn ${data.addressType === item.id ? 'selected' : ''}`}
                onClick={() => setData(prev => ({ ...prev, addressType: item.id }))}
              >
                <item.icon size={15} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>

          <fieldset className="place-order-fields" disabled={busy}>
            <div className="multi-fields">
              <label className="field-box">First name
                <input required name="firstName" onChange={onChangeHandler} value={data.firstName} type="text" placeholder="First name" />
              </label>
              <label className="field-box">Last name
                <input required name="lastName" onChange={onChangeHandler} value={data.lastName} type="text" placeholder="Last name" />
              </label>
            </div>

            <div className="multi-fields">
              <label className="field-box">Phone number
                <input required name="phone" onChange={onChangeHandler} value={data.phone} type="tel" placeholder="10-digit mobile number" />
              </label>
              <label className="field-box">Email (optional)
                <input name="email" onChange={onChangeHandler} value={data.email} type="email" placeholder="Receipt email" />
              </label>
            </div>

            <label className="field-box">House / Flat / Street address
              <input required name="street" onChange={onChangeHandler} value={data.street} type="text" placeholder="Flat no., building, street, landmark" />
            </label>

            <div className="multi-fields">
              <label className="field-box">City
                <input required name="city" onChange={onChangeHandler} value={data.city} type="text" placeholder="City" />
              </label>
              <label className="field-box">State
                <input required name="state" onChange={onChangeHandler} value={data.state} type="text" placeholder="State" />
              </label>
            </div>

            <div className="multi-fields">
              <label className="field-box">Pincode
                <input required name="pincode" onChange={onChangeHandler} value={data.pincode} type="text" inputMode="numeric" maxLength={10} placeholder="Pincode" />
              </label>
              <label className="field-box">Country
                <input required name="country" onChange={onChangeHandler} value={data.country} type="text" placeholder="Country" />
              </label>
            </div>
          </fieldset>

          <div className="notes-section">
            <span className="notes-label">Delivery instructions (optional)</span>
            <div className="note-pills">
              {DELIVERY_NOTES.map(note => (
                <button
                  key={note}
                  type="button"
                  className={`note-pill ${data.deliveryNote === note ? 'selected' : ''}`}
                  onClick={() => toggleNote(note)}
                >
                  {note}
                </button>
              ))}
            </div>
            <label className="field-box">
              <input
                name="deliveryNote"
                type="text"
                value={data.deliveryNote}
                onChange={onChangeHandler}
                placeholder="Or add a custom note for the rider (e.g. gate code)"
              />
            </label>
            <label className="save-addr-toggle">
              <input type="checkbox" checked={saveForLater} onChange={e => setSaveForLater(e.target.checked)} />
              <span>Save this address on this device for faster checkout</span>
            </label>
          </div>
        </div>

        <aside className="totals-card">
          <div className="checkout-card-head" style={{ marginBottom: 0 }}>
            <h2>Cart Totals</h2>
            <span className="checkout-step-pill">{itemCount} {itemCount === 1 ? 'item' : 'items'}</span>
          </div>

          <button
            type="button"
            className="items-accordion-btn"
            aria-expanded={showItems}
            onClick={() => setShowItems(v => !v)}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <ShoppingBag size={16} color="var(--orange)" />
              {showItems ? 'Hide items in your bag' : `Review ${itemCount} ${itemCount === 1 ? 'item' : 'items'}`}
            </span>
            {showItems ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
          </button>

          {showItems && (
            itemsInBag.length === 0 ? (
              <p className="maayree-footer-note">
                Your bag is empty.{' '}
                <button type="button" className="text-btn" onClick={() => navigate('/')}>Browse menu</button>
              </p>
            ) : (
              <div className="checkout-items-list">
                {itemsInBag.map(item => {
                  const qty = cartItems[item._id]
                  const imgSrc = item.image?.startsWith('http') ? item.image : `${url}/images/${item.image}`
                  return (
                    <div key={item._id} className="checkout-item-row">
                      <img src={imgSrc} alt={item.name} />
                      <div className="checkout-item-info">
                        <p>{item.name}</p>
                        <span>{formatPrice(item.price)} × {qty} = {formatPrice(item.price * qty)}</span>
                      </div>
                      <div className="mini-stepper">
                        <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => removeFromCart(item._id)}>
                          <Minus size={12} />
                        </button>
                        <span>{qty}</span>
                        <button type="button" aria-label={`Increase ${item.name}`} onClick={() => addToCart(item._id)}>
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          )}

          <label className="eco-toggle">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Leaf size={16} color="#166534" />
              Skip plastic cutlery &amp; tissues
            </span>
            <input type="checkbox" checked={skipCutlery} onChange={e => setSkipCutlery(e.target.checked)} />
          </label>

          <div className="totals-breakdown">
            <div className="totals-line">
              <span>Item subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="totals-line">
              <span>Delivery fee</span>
              <span>{formatPrice(delivery)}</span>
            </div>
            <div className="totals-line grand">
              <span>To pay</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <div className="payment-methods" role="radiogroup" aria-label="Payment method">
            <span className="payment-label">Payment method</span>
            <div className="payment-options">
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'cod'}
                className={`payment-opt ${paymentMethod === 'cod' ? 'selected' : ''}`}
                onClick={() => setPaymentMethod('cod')}
              >
                <Banknote size={18} />
                <div>
                  <strong>Cash on Delivery (COD)</strong>
                  <small>Pay cash or UPI when order arrives</small>
                </div>
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={paymentMethod === 'online'}
                className={`payment-opt ${paymentMethod === 'online' ? 'selected' : ''}`}
                onClick={() => setPaymentMethod('online')}
              >
                <CreditCard size={18} />
                <div>
                  <strong>Pay Online (Stripe)</strong>
                  <small>Cards &amp; secure online checkout</small>
                </div>
              </button>
            </div>
          </div>

          <div className="payment-badge">
            <ShieldCheck size={18} />
            <span>
              {paymentMethod === 'cod'
                ? 'Pay directly at your doorstep upon delivery'
                : 'Encrypted checkout via Stripe (Cards & UPI)'}
            </span>
          </div>

          {error && <p className="form-error" role="alert">{error}</p>}

          <button type="submit" className="pay-btn" disabled={busy || itemsInBag.length === 0}>
            <span>
              {busy
                ? (paymentMethod === 'cod' ? 'Placing COD order…' : 'Redirecting to payment…')
                : (paymentMethod === 'cod'
                  ? `Place COD Order · ${formatPrice(total)}`
                  : `Pay ${formatPrice(total)} online`)}
            </span>
            <ArrowRight size={18} />
          </button>
        </aside>
      </form>
    </section>
  )
}
