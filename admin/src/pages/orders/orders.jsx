import React, { useEffect, useMemo, useState } from 'react'
import './orders.css'
import axios from 'axios'
import { toast } from 'react-toastify'
import { assets } from '../../assets/assets.js'
import { formatPrice } from '../../utils/price.js'

const STATUS_FILTERS = ['All', 'Food Processing', 'Out for Delievery', 'Delivered']

function Orders({ url }) {
  const [orders, setOrders] = useState([])
  const [statusFilter, setStatusFilter] = useState('All')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    axios.get(url + '/api/order/list')
      .then(({ data }) => {
        if (!active) return
        if (data.success) setOrders(data.data || [])
        else toast.error('Could not load orders')
      })
      .catch(() => {
        if (active) toast.error('Could not load orders')
      })
    return () => { active = false }
  }, [url, refresh])

  const statusHandler = async (event, orderId) => {
    try {
      const response = await axios.post(url + '/api/order/status', {
        orderId,
        status: event.target.value,
      })
      if (response.data.success) {
        toast.success('Order status updated')
        setRefresh(value => value + 1)
      } else {
        toast.error('Could not update order status')
      }
    } catch {
      toast.error('Could not update order status')
    }
  }

  const counts = useMemo(() => {
    const map = { All: orders.length }
    for (const st of STATUS_FILTERS.slice(1)) {
      map[st] = orders.filter(o => o.status === st).length
    }
    return map
  }, [orders])

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const list = orders.filter(order => {
      if (statusFilter !== 'All' && order.status !== statusFilter) return false
      if (paymentFilter === 'paid' && !order.payment) return false
      if (paymentFilter === 'cod' && order.paymentMethod !== 'cod') return false
      if (paymentFilter === 'unpaid' && (order.payment || order.paymentMethod === 'cod')) return false
      if (!q) return true

      const ref = `ord-${String(order._id).slice(-6)}`.toLowerCase()
      const customer = `${order.address?.firstName || ''} ${order.address?.lastName || ''}`.toLowerCase()
      const phone = String(order.address?.phone || '').toLowerCase()
      const city = String(order.address?.city || '').toLowerCase()
      const itemsText = (order.items || []).map(i => i.name).join(' ').toLowerCase()
      return [ref, customer, phone, city, itemsText].some(field => field.includes(q))
    })

    if (sortBy === 'newest') {
      return [...list].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0))
    }
    if (sortBy === 'oldest') {
      return [...list].sort((a, b) => new Date(a.date || 0) - new Date(b.date || 0))
    }
    if (sortBy === 'amount-high') {
      return [...list].sort((a, b) => (b.amount || 0) - (a.amount || 0))
    }
    return list
  }, [orders, statusFilter, paymentFilter, searchQuery, sortBy])

  function resetFilters() {
    setStatusFilter('All')
    setPaymentFilter('all')
    setSearchQuery('')
    setSortBy('newest')
  }

  const hasFilters = statusFilter !== 'All' || paymentFilter !== 'all' || searchQuery.trim() !== ''

  return (
    <div className="order add">
      <div className="orders-top-bar">
        <h3>Order Page ({filteredOrders.length})</h3>
        <div className="orders-controls">
          <input
            type="search"
            className="orders-search"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search customer, phone, city, dish, ORD-..."
          />
          <select value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)}>
            <option value="all">All Payments</option>
            <option value="cod">Cash on Delivery (COD)</option>
            <option value="paid">Paid</option>
            <option value="unpaid">Unpaid online</option>
          </select>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="amount-high">Highest amount</option>
          </select>
        </div>
      </div>

      <div className="orders-filter-pills">
        {STATUS_FILTERS.map(status => (
          <button
            key={status}
            type="button"
            className={statusFilter === status ? 'active' : ''}
            onClick={() => setStatusFilter(status)}
          >
            {status === 'Out for Delievery' ? 'Out for Delivery' : status} ({counts[status] || 0})
          </button>
        ))}
        {hasFilters && (
          <button type="button" className="reset-link" onClick={resetFilters}>
            Reset filters
          </button>
        )}
      </div>

      <div className="order-list">
        {filteredOrders.length === 0 ? (
          <div className="orders-empty-admin">
            <p>No orders match your current filters.</p>
            {hasFilters && (
              <button type="button" onClick={resetFilters}>Show all orders</button>
            )}
          </div>
        ) : (
          filteredOrders.map(order => (
            <div key={order._id} className="order-item">
              <img src={assets.parcel_icon} alt="" />
              <div>
                <div className="order-meta-line">
                  <span className="order-ref-tag">ORD-{String(order._id).slice(-6).toUpperCase()}</span>
                  <span className={`order-pay-tag ${order.paymentMethod === 'cod' ? 'cod' : order.payment ? 'paid' : 'unpaid'}`}>
                    {order.paymentMethod === 'cod'
                      ? (order.payment ? 'COD · Paid' : 'COD')
                      : (order.payment ? 'Paid' : 'Unpaid')}
                  </span>
                  {order.date && (
                    <span className="order-date-tag">
                      {new Date(order.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  )}
                </div>
                <p className="order-item-food">
                  {(order.items || []).map(item => `${item.name} × ${item.quantity}`).join(', ')}
                </p>
                <p className="order-item-name">
                  {order.address?.firstName} {order.address?.lastName}
                </p>
                <div className="order-item-address">
                  <p>{order.address?.street},</p>
                  <p>{order.address?.city}, {order.address?.state}, {order.address?.country}, {order.address?.pincode}</p>
                </div>
                <p className="order-item-phone">{order.address?.phone}</p>
              </div>
              <p>Items: {order.items?.length || 0}</p>
              <p><b>{formatPrice(order.amount || 0)}</b></p>
              <select onChange={event => statusHandler(event, order._id)} value={order.status}>
                <option value="Food Processing">Food Processing</option>
                <option value="Out for Delievery">Out for Delievery</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Orders
