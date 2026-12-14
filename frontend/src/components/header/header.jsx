import { useContext, useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronDown, MapPin, Minus, Navigation, Plus, Search, X } from 'lucide-react'
import { StoreContext } from '../../context/context'
import { formatPrice } from '../../utils'
import './header.css'

const POPULAR_TAGS = ['Salad', 'Rolls', 'Deserts', 'Sandwich', 'Cake', 'Pasta', 'Noodles']
const QUICK_AREAS = [
  'Connaught Place, New Delhi',
  'Indiranagar, Bengaluru',
  'Bandra West, Mumbai',
  'Kothrud, Pune',
]

export default function Header({ query, search }) {
  const { url, address, saveAddress, food_list, cartItems, addToCart, removeFromCart } = useContext(StoreContext)
  const [editing, setEditing] = useState(false)
  const [suggest, setSuggest] = useState(false)
  const [draftAddress, setDraftAddress] = useState(address)
  const [locating, setLocating] = useState(false)
  const [locError, setLocError] = useState('')

  const locationRef = useRef(null)
  const searchRef = useRef(null)
  const searchInputRef = useRef(null)

  useEffect(() => {
    setDraftAddress(address)
  }, [address])

  useEffect(() => {
    function handleOutside(event) {
      if (locationRef.current && !locationRef.current.contains(event.target)) {
        setEditing(false)
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSuggest(false)
      }
    }
    function handleEsc(event) {
      if (event.key === 'Escape') {
        setEditing(false)
        setSuggest(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    window.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      window.removeEventListener('keydown', handleEsc)
    }
  }, [])

  const trimmed = query.trim().toLowerCase()
  const matches = trimmed
    ? food_list.filter(item =>
        [item.name, item.category, item.restaurantName || 'Tomato Kitchen'].some(text =>
          text.toLowerCase().includes(trimmed)
        )
      ).slice(0, 8)
    : []

  function selectTag(tag) {
    search(tag)
    setSuggest(true)
    searchInputRef.current?.focus()
  }

  function showResults(value) {
    search(value)
    setSuggest(false)
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' })
  }

  function applyLocation(value) {
    const clean = value.trim()
    if (!clean) return
    saveAddress(clean)
    setDraftAddress(clean)
    setEditing(false)
    setLocError('')
  }

  function detectLocation() {
    if (!navigator.geolocation) {
      setLocError('Location detection is not supported in this browser.')
      return
    }
    setLocating(true)
    setLocError('')
    navigator.geolocation.getCurrentPosition(
      async pos => {
        try {
          const { latitude, longitude } = pos.coords
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          )
          const data = await res.json()
          const addr = data?.address || {}
          const label = [addr.suburb || addr.neighbourhood || addr.road, addr.city || addr.town || addr.state]
            .filter(Boolean)
            .join(', ')
          applyLocation(label || data?.display_name?.split(',').slice(0, 2).join(', ') || 'Current location')
        } catch {
          setLocError('Could not fetch area name. Please type or pick an area below.')
        } finally {
          setLocating(false)
        }
      },
      () => {
        setLocating(false)
        setLocError('Location permission denied. Type your area or pick one below.')
      },
      { timeout: 8000 }
    )
  }

  return (
    <section className="hero">
      <div className="food-art left" /><div className="food-art right" />
      <div className="hero-center">
        <h1>Good food,<br />right at your door.</h1>

        <div className="find">
          <div className="location" ref={locationRef}>
            <button
              type="button"
              className={`find-box location-trigger ${editing ? 'active' : ''}`}
              onClick={() => { setEditing(v => !v); setSuggest(false); setLocError('') }}
              aria-expanded={editing}
            >
              <span className="pin-badge"><MapPin size={18} /></span>
              <span className="loc-copy">
                <small>Deliver to</small>
                <b>{address || 'Set delivery area'}</b>
              </span>
              <ChevronDown size={18} className={`chev ${editing ? 'rotated' : ''}`} />
            </button>

            {editing && (
              <div className="flyout location-flyout">
                <div className="flyout-head">
                  <h3>Choose delivery location</h3>
                  <button type="button" className="flyout-close" aria-label="Close location picker" onClick={() => setEditing(false)}>
                    <X size={16} />
                  </button>
                </div>

                <form className="loc-form" onSubmit={e => { e.preventDefault(); applyLocation(draftAddress) }}>
                  <div className="loc-input-wrap">
                    <MapPin size={17} color="var(--orange)" />
                    <input
                      name="street"
                      autoFocus
                      value={draftAddress}
                      onChange={e => setDraftAddress(e.target.value)}
                      placeholder="Enter street, area or landmark"
                      maxLength={150}
                      required
                    />
                    {draftAddress && (
                      <button type="button" className="loc-clear-input" aria-label="Clear text" onClick={() => setDraftAddress('')}>
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  <button type="button" className="detect-btn" disabled={locating} onClick={detectLocation}>
                    <Navigation size={15} />
                    <span>{locating ? 'Detecting your area…' : 'Use current location'}</span>
                  </button>

                  {locError && <p className="loc-error">{locError}</p>}

                  <div className="quick-areas">
                    <span>Popular areas</span>
                    <div className="area-chips">
                      {QUICK_AREAS.map(area => (
                        <button key={area} type="button" className="area-chip" onClick={() => applyLocation(area)}>
                          {area}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="loc-actions">
                    <button type="submit" className="save-loc-btn">Save location</button>
                    {address && (
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => { saveAddress(''); setDraftAddress(''); setEditing(false) }}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </form>
              </div>
            )}
          </div>

          <form
            ref={searchRef}
            className={`find-box search ${suggest ? 'active' : ''}`}
            role="search"
            onSubmit={e => { e.preventDefault(); showResults(query) }}
          >
            <Search size={20} className="search-icon" />
            <input
              ref={searchInputRef}
              aria-label="Search dishes and restaurants"
              placeholder="Search for pizza, biryani, desserts…"
              value={query}
              onFocus={() => { setSuggest(true); setEditing(false) }}
              onChange={e => { search(e.target.value); setSuggest(true) }}
            />
            {query && (
              <button type="button" className="clear-search" aria-label="Clear search" onClick={() => { search(''); setSuggest(true); searchInputRef.current?.focus() }}>
                <X size={17} />
              </button>
            )}
            <button type="submit" aria-label="Show results" className="go">
              <ArrowRight size={20} />
            </button>

            {suggest && (
              <div className="flyout results">
                {!trimmed ? (
                  <div className="popular-searches">
                    <small>Popular searches</small>
                    <div className="popular-tags">
                      {POPULAR_TAGS.map(tag => (
                        <button key={tag} type="button" className="popular-tag" onClick={() => selectTag(tag)}>
                          {tag}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : matches.length ? (
                  <div className="result-items">
                    {matches.map(item => {
                      const imgSrc = item.image?.startsWith('http') ? item.image : `${url}/images/${item.image}`
                      const qty = cartItems[item._id] || 0
                      return (
                        <div key={item._id} className="result-row" onClick={() => showResults(item.name)} role="button" tabIndex={0}
                          onKeyDown={e => { if (e.key === 'Enter') showResults(item.name) }}>
                          <img src={imgSrc} alt="" />
                          <span className="result-meta">
                            <b>{item.name}</b>
                            <small>{item.category} · {formatPrice(item.price)}</small>
                          </span>
                          <div className="result-actions" onClick={e => e.stopPropagation()}>
                            {item.available === false ? (
                              <span className="result-unavailable">Unavailable</span>
                            ) : qty > 0 ? (
                              <div className="result-qty">
                                <button type="button" aria-label={`Decrease ${item.name}`} onClick={() => removeFromCart(item._id)}>
                                  <Minus size={12} />
                                </button>
                                <span>{qty}</span>
                                <button type="button" aria-label={`Increase ${item.name}`} onClick={() => addToCart(item._id)}>
                                  <Plus size={12} />
                                </button>
                              </div>
                            ) : (
                              <button type="button" className="result-add" onClick={() => addToCart(item._id)}>
                                + Add
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                    <button type="submit" className="see-all-results">
                      See all results for “{query.trim()}” →
                    </button>
                  </div>
                ) : (
                  <p className="no-results">No dishes matching “{query.trim()}”. Try Salad, Cake, or Rolls.</p>
                )}
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  )
}
