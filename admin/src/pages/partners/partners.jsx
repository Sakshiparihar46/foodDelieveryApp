import { useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'react-toastify'
import { formatPrice } from '../../utils/price.js'
import './partners.css'

export default function Partners({ url }) {
  const [partners, setPartners] = useState([])
  const [filter, setFilter] = useState('all')
  const [refresh, setRefresh] = useState(0)

  useEffect(() => {
    let active = true
    axios.get(url + '/api/partner/list')
      .then(({ data }) => {
        if (!active) return
        if (data.success) setPartners(data.data)
        else toast.error('Could not load partner applications')
      })
      .catch(() => {
        if (active) toast.error('Could not load partner applications')
      })
    return () => { active = false }
  }, [url, refresh])

  async function statusHandler(event, partnerId) {
    try {
      const { data } = await axios.post(url + '/api/partner/status', {
        partnerId,
        status: event.target.value,
      })
      if (data.success) {
        toast.success('Partner status updated')
        setRefresh(v => v + 1)
      } else {
        toast.error(data.message || 'Could not update status')
      }
    } catch {
      toast.error('Could not update status')
    }
  }

  async function removeHandler(id) {
    try {
      const { data } = await axios.post(url + '/api/partner/remove', { id })
      if (data.success) {
        toast.success(data.message)
        setRefresh(v => v + 1)
      } else {
        toast.error('Could not remove application')
      }
    } catch {
      toast.error('Could not remove application')
    }
  }

  const visible = partners.filter(item => filter === 'all' || item.type === filter)

  return (
    <div className="partners-page">
      <div className="partners-header">
        <h3>Partner Applications ({visible.length})</h3>
        <div className="partners-filters">
          <button type="button" className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
            All ({partners.length})
          </button>
          <button type="button" className={filter === 'restaurant' ? 'active' : ''} onClick={() => setFilter('restaurant')}>
            Restaurants ({partners.filter(p => p.type === 'restaurant').length})
          </button>
          <button type="button" className={filter === 'delivery' ? 'active' : ''} onClick={() => setFilter('delivery')}>
            Delivery ({partners.filter(p => p.type === 'delivery').length})
          </button>
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="partners-empty">No partner applications yet.</div>
      ) : (
        <div>
          {visible.map(item => (
            <div key={item._id} className="partner-row">
              <div>
                <span className="partner-type-badge">{item.type}</span>
                <p className="partner-ref">PRT-{String(item._id).slice(-6).toUpperCase()}</p>
              </div>

              <div>
                <p className="partner-name">
                  {item.type === 'restaurant' ? `${item.businessName} (${item.fullName})` : item.fullName}
                </p>
                <div className="partner-meta">
                  <p>City: {item.city}</p>
                  {item.type === 'delivery' && <p>Vehicle: {item.vehicleType}</p>}
                  {item.createdAt && <p>Applied: {new Date(item.createdAt).toLocaleDateString('en-IN')}</p>}
                </div>
                {item.type === 'restaurant' && item.cuisines?.length > 0 && (
                  <div className="partner-tags">
                    {item.cuisines.map(c => <span key={c}>{c}</span>)}
                  </div>
                )}
              </div>

              <div className="partner-meta">
                <p>{item.phone}</p>
                <p>{item.email}</p>
              </div>

              <div>
                <p style={{ fontSize: 12, color: '#888' }}>Est. Monthly</p>
                <b>{formatPrice(item.estimatedMonthly || 0)}</b>
              </div>

              <select value={item.status} onChange={e => statusHandler(e, item._id)}>
                <option value="Under Review">Under Review</option>
                <option value="Approved">Approved</option>
                <option value="Rejected">Rejected</option>
              </select>

              <button type="button" className="partner-remove" title="Remove application" onClick={() => removeHandler(item._id)}>
                X
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
