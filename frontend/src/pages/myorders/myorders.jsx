import { useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { ArrowRight, Package, RefreshCw } from 'lucide-react'
import { StoreContext } from '../../context/context.jsx'
import { formatPrice } from '../../utils'
import './myorders.css'

export default function MyOrders() {
  const { url, token } = useContext(StoreContext)
  const navigate = useNavigate()
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(Boolean(token))
  const [error, setError] = useState('')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    if (!token) return
    let active = true
    axios.post(url + '/api/order/userorders', {}, { headers: { token } })
      .then(({ data: res }) => {
        if (!active) return
        if (res.success) {
          setError('')
          setData([...(res.data || [])].reverse())
        } else {
          setError('Could not load your orders.')
        }
      })
      .catch(() => {
        if (active) setError('Could not load your orders.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [token, url, refresh])

  function refreshOrders() {
    setLoading(true)
    setRefresh(v => v + 1)
  }

  return (
    <section className="my-orders">
      <div className="orders-head">
        <div>
          <span className="orders-eyebrow">TOMATO · ORDER HISTORY</span>
          <h1>My Orders <span>({data.length})</span></h1>
        </div>
        {data.length > 0 && (
          <button type="button" className="orders-refresh-btn" onClick={refreshOrders}>
            <RefreshCw size={14} className={loading ? 'spin' : ''} />
            <span>Refresh status</span>
          </button>
        )}
      </div>

      {loading && data.length === 0 ? (
        <p className="notice">Loading your orders…</p>
      ) : error ? (
        <div className="orders-empty">
          <h2>Something went wrong</h2>
          <p>{error}</p>
          <button type="button" className="orders-cta-btn" onClick={refreshOrders}>
            <span>Try again</span>
          </button>
        </div>
      ) : data.length === 0 ? (
        <div className="orders-empty">
          <div className="orders-empty-badge">
            <Package size={26} />
          </div>
          <h2>No orders yet</h2>
          <p>
            You haven’t placed any orders yet. Explore our freshly cooked dishes and place your first order!
          </p>
          <button type="button" className="orders-cta-btn" onClick={() => navigate('/')}>
            <span>Browse menu</span>
            <ArrowRight size={16} />
          </button>
        </div>
      ) : (
        <div className="orders-list">
          {data.map(order => {
            const itemsCount = order.items.reduce((sum, item) => sum + (item.quantity || 1), 0)
            const isDelivered = String(order.status || '').toLowerCase().includes('delivered')
            return (
              <div key={order._id} className="order-card">
                <div className="order-icon-box">
                  <Package size={24} />
                </div>

                <div className="order-main">
                  <div className="order-top-meta">
                    <span className="order-id">ORD-{String(order._id).slice(-6).toUpperCase()}</span>
                    <span className={`order-pay-pill ${order.paymentMethod === 'cod' ? 'cod' : 'online'}`}>
                      {order.paymentMethod === 'cod'
                        ? (order.payment ? 'COD · Paid' : 'Cash on Delivery')
                        : (order.payment ? 'Paid online' : 'Payment pending')}
                    </span>
                    {order.date && (
                      <span className="order-date">
                        {new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    )}
                  </div>
                  <p className="order-items-text">
                    {order.items.map(item => `${item.name} × ${item.quantity}`).join(', ')}
                  </p>
                </div>

                <div className="order-amount">
                  <small>{itemsCount} {itemsCount === 1 ? 'item' : 'items'}</small>
                  <b>{formatPrice(order.amount)}</b>
                </div>

                <div className={`order-status-pill ${isDelivered ? 'done' : 'active'}`}>
                  <span className="dot" />
                  <span>{order.status}</span>
                </div>

                <button type="button" className="track-btn" onClick={refreshOrders}>
                  Track order
                </button>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
