import { useContext, useMemo, useState } from 'react'
import axios from 'axios'
import {
  BadgeCheck, Bike, CheckCircle2, ChevronDown, ChevronUp,
  Clock, IndianRupee, Sparkles, Store, TrendingUp, Zap
} from 'lucide-react'
import { StoreContext } from '../../context/context'
import { formatPrice } from '../../utils'
import './Partners.css'

const CUISINES = [
  'North Indian', 'Biryani', 'Chinese', 'Pizza',
  'Burgers', 'Desserts', 'South Indian', 'Beverages'
]
const CITIES = ['Delhi NCR', 'Mumbai', 'Bengaluru', 'Pune', 'Jaipur', 'Indore', 'Lucknow', 'Other']
const VEHICLES = [
  { id: 'Bike / Scooter', label: 'Bike / Scooter' },
  { id: 'Electric EV', label: 'Electric EV' },
  { id: 'Bicycle', label: 'Bicycle' },
]

const FAQS = {
  restaurant: [
    { q: 'How fast can my restaurant go live?', a: 'Most kitchens complete menu setup and go live within 24–48 hours after document verification.' },
    { q: 'When do I receive order payouts?', a: 'Payouts are settled directly to your registered bank account every week with clear order-level statements.' },
    { q: 'Can I update dish prices and availability anytime?', a: 'Yes, you get instant control through the Tomato Admin dashboard to add dishes, adjust prices, or pause items.' },
    { q: 'Is there a minimum order guarantee or setup fee?', a: 'Zero setup fee for new local kitchens during onboarding — you only pay a transparent per-order fee.' },
  ],
  delivery: [
    { q: 'When do delivery partners get paid?', a: 'Weekly bank transfers every Tuesday, plus instant peak-hour and weekend surge incentives.' },
    { q: 'Can I choose my own working hours?', a: 'Yes! Log in anytime for morning, lunch, or dinner slots — full-time or part-time.' },
    { q: 'Do I need my own vehicle?', a: 'Yes, you can deliver using a bike, scooter, EV, or bicycle depending on your zone.' },
    { q: 'What documents are required after applying?', a: 'Just a valid Aadhaar/PAN, active bank account, and driving licence (if using a motorised vehicle).' },
  ],
}

export default function Partners({ signUp }) {
  const { url, user } = useContext(StoreContext)
  const [role, setRole] = useState('restaurant')

  // Earnings calculator state
  const [ordersPerDay, setOrdersPerDay] = useState(35)
  const [avgOrder, setAvgOrder] = useState(340)
  const [deliveriesPerDay, setDeliveriesPerDay] = useState(16)
  const [daysPerWeek, setDaysPerWeek] = useState(6)
  const [peakBonus, setPeakBonus] = useState(true)

  // Application form state
  const [form, setForm] = useState({
    fullName: user?.name || '',
    phone: user?.phone?.replace(/^\+91/, '') || '',
    email: user?.email || '',
    city: 'Delhi NCR',
    businessName: '',
    cuisines: ['North Indian', 'Biryani'],
    vehicleType: 'Bike / Scooter',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [openFaq, setOpenFaq] = useState(0)
  const [submitted, setSubmitted] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('partnerApplication') || 'null')
    } catch {
      return null
    }
  })

  const estimate = useMemo(() => {
    if (role === 'restaurant') {
      const weekly = ordersPerDay * avgOrder * 7 * 0.85
      const monthly = weekly * 4.3
      return { weekly: Math.round(weekly), monthly: Math.round(monthly) }
    }
    const perOrder = peakBonus ? 62 : 45
    const weekly = deliveriesPerDay * perOrder * daysPerWeek
    const monthly = weekly * 4.3
    return { weekly: Math.round(weekly), monthly: Math.round(monthly) }
  }, [role, ordersPerDay, avgOrder, deliveriesPerDay, daysPerWeek, peakBonus])

  const completion = useMemo(() => {
    const checks = [
      form.fullName.trim().length > 1,
      /^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, '')),
      /\S+@\S+\.\S+/.test(form.email.trim()),
      form.city.trim().length > 0,
      role === 'restaurant' ? form.businessName.trim().length > 1 : Boolean(form.vehicleType),
    ]
    const done = checks.filter(Boolean).length
    return { done, total: checks.length, pct: Math.round((done / checks.length) * 100) }
  }, [form, role])

  function updateField(e) {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  function toggleCuisine(item) {
    setForm(prev => {
      const exists = prev.cuisines.includes(item)
      const next = exists ? prev.cuisines.filter(c => c !== item) : [...prev.cuisines, item].slice(0, 6)
      return { ...prev, cuisines: next }
    })
  }

  async function submitApplication(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { data } = await axios.post(url + '/api/partner/apply', {
        type: role,
        ...form,
        estimatedMonthly: estimate.monthly,
      })
      if (!data.success) throw new Error(data.message)
      setSubmitted(data.application)
      localStorage.setItem('partnerApplication', JSON.stringify(data.application))
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit application. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  function resetApplication() {
    setSubmitted(null)
    localStorage.removeItem('partnerApplication')
    setError('')
  }

  const perks = role === 'restaurant' ? [
    { icon: TrendingUp, title: 'Reach thousands of local foodies', desc: 'Get instant visibility on Tomato search, categories, and curated collections.' },
    { icon: Clock, title: '48-hour express onboarding', desc: 'Upload your menu once and start receiving orders in as little as 2 days.' },
    { icon: IndianRupee, title: 'Weekly transparent payouts', desc: 'Track every order and settlement cleanly with zero hidden deductions.' },
  ] : [
    { icon: Zap, title: 'Flexible shifts, your rules', desc: 'Go online whenever you want — earn extra during lunch and dinner peaks.' },
    { icon: IndianRupee, title: 'Weekly payouts + surge bonuses', desc: 'Base pay per delivery plus rain, peak-hour, and weekend streak rewards.' },
    { icon: BadgeCheck, title: 'Instant onboarding support', desc: 'Fast digital verification so you can hit the road right away.' },
  ]

  const faqs = FAQS[role]

  return (
    <div className="partner-page">
      <section className="partner-hero">
        <div className="wrap partner-hero-inner">
          <div>
            <span className="partner-badge"><Sparkles size={15} /> Tomato Partner Network</span>
            <h1>{role === 'restaurant' ? 'Grow your kitchen with every order.' : 'Deliver smiles. Earn on your schedule.'}</h1>
            <p className="partner-sub">
              {role === 'restaurant'
                ? 'Join hundreds of local restaurants and cloud kitchens reaching hungry customers across your city.'
                : 'Be your own boss with flexible hours, weekly bank payouts, and peak-hour bonuses.'}
            </p>
            <div className="partner-tabs" role="tablist" aria-label="Partner type">
              <button type="button" role="tab" aria-selected={role === 'restaurant'}
                className={role === 'restaurant' ? 'active' : ''}
                onClick={() => { setRole('restaurant'); setError(''); setOpenFaq(0) }}>
                <Store size={17} /> Restaurant Partner
              </button>
              <button type="button" role="tab" aria-selected={role === 'delivery'}
                className={role === 'delivery' ? 'active' : ''}
                onClick={() => { setRole('delivery'); setError(''); setOpenFaq(0) }}>
                <Bike size={17} /> Delivery Partner
              </button>
            </div>
            <div className="partner-hero-actions">
              <a className="partner-outline-btn" href="#partner-apply">Apply in 60 seconds</a>
              {!user && signUp && (
                <button type="button" className="partner-outline-btn" onClick={signUp}>
                  Customer Sign Up
                </button>
              )}
            </div>
          </div>

          <div className="partner-stats">
            <div className="stat-card">
              <strong>0%</strong>
              <span>Onboarding fee for new partners</span>
            </div>
            <div className="stat-card">
              <strong>48 hrs</strong>
              <span>Average verification turnaround</span>
            </div>
            <div className="stat-card">
              <strong>Weekly</strong>
              <span>Direct bank payout cycle</span>
            </div>
            <div className="stat-card">
              <strong>24×7</strong>
              <span>Dedicated partner support</span>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap partner-grid">
        <div className="stack">
          <section className="partner-card" aria-label="Earnings calculator">
            <h2>{role === 'restaurant' ? 'Estimate your kitchen revenue' : 'Calculate your delivery earnings'}</h2>
            <p className="card-lead">
              Move the sliders below to preview how much you can earn with Tomato every week and month.
            </p>

            {role === 'restaurant' ? (
              <div className="calc-block">
                <label className="slider-row">
                  <span className="slider-head"><span>Orders per day</span><b>{ordersPerDay} orders</b></span>
                  <input type="range" min="5" max="200" step="5" value={ordersPerDay}
                    onChange={e => setOrdersPerDay(Number(e.target.value))} />
                </label>
                <label className="slider-row">
                  <span className="slider-head"><span>Average order value</span><b>{formatPrice(avgOrder)}</b></span>
                  <input type="range" min="150" max="1200" step="10" value={avgOrder}
                    onChange={e => setAvgOrder(Number(e.target.value))} />
                </label>
              </div>
            ) : (
              <div className="calc-block">
                <label className="slider-row">
                  <span className="slider-head"><span>Deliveries per day</span><b>{deliveriesPerDay} trips</b></span>
                  <input type="range" min="5" max="35" step="1" value={deliveriesPerDay}
                    onChange={e => setDeliveriesPerDay(Number(e.target.value))} />
                </label>
                <label className="slider-row">
                  <span className="slider-head"><span>Active days per week</span><b>{daysPerWeek} days</b></span>
                  <input type="range" min="3" max="7" step="1" value={daysPerWeek}
                    onChange={e => setDaysPerWeek(Number(e.target.value))} />
                </label>
                <label className="peak-toggle">
                  <span>Include peak-hour &amp; weekend incentives</span>
                  <input type="checkbox" checked={peakBonus} onChange={e => setPeakBonus(e.target.checked)} />
                </label>
              </div>
            )}

            <div className="calc-result">
              <div>
                <small>Weekly estimate</small>
                <strong>{formatPrice(estimate.weekly)}</strong>
              </div>
              <div>
                <small>Monthly potential</small>
                <strong>{formatPrice(estimate.monthly)}</strong>
              </div>
              <p className="calc-note">
                {role === 'restaurant'
                  ? 'Estimated net kitchen payout after standard platform charges.'
                  : 'Includes base delivery payouts' + (peakBonus ? ' + surge & weekend bonuses.' : '.')}
              </p>
            </div>

            <div className="perks-list">
              {perks.map(item => (
                <div className="perk-item" key={item.title}>
                  <div className="perk-icon"><item.icon size={18} /></div>
                  <div>
                    <strong>{item.title}</strong>
                    <span>{item.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="partner-card" id="partner-apply" aria-label="Partner registration form">
          <h2>{role === 'restaurant' ? 'Register your restaurant' : 'Join as a delivery partner'}</h2>
          <p className="card-lead">
            Fill in your details below — our onboarding team will reach out to activate your partner account.
          </p>

          {submitted ? (
            <div className="ticket-card">
              <div className="ticket-head">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 750 }}>
                  <CheckCircle2 size={22} color="#166534" /> Application submitted
                </span>
                <span className="ticket-status">{submitted.status}</span>
              </div>
              <div>
                <small style={{ color: 'var(--muted)', fontWeight: 700 }}>Reference ID</small>
                <div className="ticket-ref">{submitted.reference}</div>
              </div>
              <p style={{ fontSize: 14, color: 'var(--ink)', lineHeight: 1.55 }}>
                Thanks, <b>{submitted.fullName}</b>! Your{' '}
                <b>{submitted.type === 'restaurant' ? `restaurant (${submitted.businessName})` : 'delivery partner'}</b>{' '}
                application for <b>{submitted.city}</b> has been received.
              </p>
              <div className="ticket-actions">
                <button type="button" className="secondary" onClick={resetApplication}>
                  Submit another application
                </button>
                {!user && signUp && (
                  <button type="button" className="primary" onClick={signUp}>
                    Create customer account
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              <div className="progress-wrap">
                <div className="progress-meta">
                  <span>Application readiness</span>
                  <span>{completion.done}/{completion.total} completed</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${completion.pct}%` }} />
                </div>
              </div>

              <form onSubmit={submitApplication} className="stack partner-form">
                <fieldset className="stack" disabled={busy}>
                  <div className="two-col">
                    <label>Full name
                      <input name="fullName" type="text" value={form.fullName} onChange={updateField}
                        placeholder="Your full name" maxLength={80} required />
                    </label>
                    <label>Mobile number
                      <input name="phone" type="tel" value={form.phone} onChange={updateField}
                        placeholder="10-digit mobile number" maxLength={14} required />
                    </label>
                  </div>

                  <div className="two-col">
                    <label>Email address
                      <input name="email" type="email" value={form.email} onChange={updateField}
                        placeholder="you@example.com" required />
                    </label>
                    <label>City
                      <select name="city" value={form.city} onChange={updateField}>
                        {CITIES.map(city => <option key={city} value={city}>{city}</option>)}
                      </select>
                    </label>
                  </div>

                  {role === 'restaurant' ? (
                    <>
                      <label>Restaurant or cloud kitchen name
                        <input name="businessName" type="text" value={form.businessName} onChange={updateField}
                          placeholder="e.g. Spice Route Kitchen" maxLength={100} required />
                      </label>
                      <div>
                        <span className="field-label">Select cuisines you serve (up to 6)</span>
                        <div className="chip-group">
                          {CUISINES.map(item => (
                            <button key={item} type="button"
                              className={`chip-btn ${form.cuisines.includes(item) ? 'selected' : ''}`}
                              onClick={() => toggleCuisine(item)}>
                              {item}
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  ) : (
                    <div>
                      <span className="field-label">Choose your delivery vehicle</span>
                      <div className="vehicle-grid">
                        {VEHICLES.map(v => (
                          <button key={v.id} type="button"
                            className={`vehicle-card ${form.vehicleType === v.id ? 'selected' : ''}`}
                            onClick={() => setForm(prev => ({ ...prev, vehicleType: v.id }))}>
                            <Bike size={20} />
                            <span>{v.label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {error && <p className="form-error" role="alert">{error}</p>}

                  <button type="submit" className="primary">
                    {busy ? 'Submitting application…' : `Submit ${role === 'restaurant' ? 'Restaurant' : 'Partner'} Application`}
                  </button>
                </fieldset>
              </form>
            </>
          )}
        </section>
      </div>

      <section className="wrap faq-section" aria-label="Partner FAQs">
        <h2>Frequently asked questions</h2>
        <div className="faq-list">
          {faqs.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div className="faq-item" key={item.q}>
                <button type="button" className="faq-trigger" aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}>
                  <span>{item.q}</span>
                  {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {isOpen && <div className="faq-body">{item.a}</div>}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
