import { useContext, useState } from 'react'
import { ArrowRight, ChevronDown, MapPin, Search, X } from 'lucide-react'
import { StoreContext } from '../../context/context'
import './header.css'

export default function Header({ query, search }) {
  const { address, saveAddress, food_list } = useContext(StoreContext)
  const [editing, setEditing] = useState(false)
  const [suggest, setSuggest] = useState(false)
  const matches = food_list.filter(item =>
    [item.name, item.category, item.restaurantName || 'Tomato Kitchen'].some(text =>
      text.toLowerCase().includes(query.trim().toLowerCase()))
  ).slice(0, 4)

  function showResults(value) {
    search(value)
    setSuggest(false)
    document.getElementById('dishes')?.scrollIntoView({ behavior: 'smooth' })
  }

  return <section className="hero">
    <div className="food-art left" /><div className="food-art right" />
    <div className="hero-center">
      <h1>Good food,<br />right at your door.</h1>
      <div className="find">
        <div className="location" onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setEditing(false) }}
          onKeyDown={e => { if (e.key === 'Escape') setEditing(false) }}>
          <button className="find-box" onClick={() => setEditing(!editing)} aria-expanded={editing}>
            <MapPin className="pin" size={24} />
            <span>{address || 'Delivery location'}</span><ChevronDown size={19} />
          </button>
          {editing && <form className="flyout stack" onSubmit={e => {
            e.preventDefault()
            const value = e.currentTarget.elements.street.value.trim()
            if (value) { saveAddress(value); setEditing(false) }
          }}>
            <label>Deliver to<input name="street" autoFocus defaultValue={address} placeholder="Street, building or area" maxLength={150} required /></label>
            <button className="primary">Save location</button>
            {address && <button type="button" className="text-btn" onClick={() => { saveAddress(''); setEditing(false) }}>Clear location</button>}
          </form>}
        </div>
        <form className="find-box search" role="search"
          onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setSuggest(false) }}
          onKeyDown={e => { if (e.key === 'Escape') setSuggest(false) }}
          onSubmit={e => { e.preventDefault(); showResults(query) }}>
          <Search size={22} />
          <input aria-label="Search dishes and restaurants" placeholder="Search for a dish or restaurant"
            value={query} onFocus={() => setSuggest(true)} onChange={e => { search(e.target.value); setSuggest(true) }} />
          {query && <button type="button" aria-label="Clear search" onClick={() => search('')}><X size={18} /></button>}
          <button aria-label="Show results" className="go"><ArrowRight size={22} /></button>
          {suggest && query.trim() && <div className="flyout results">
            {matches.length ? matches.map(item => <button key={item._id} type="button" onClick={() => showResults(item.name)}>
              <img src={item.image} alt="" />{item.name}
            </button>) : <p>No dishes found. Try a different search.</p>}
          </div>}
        </form>
      </div>
    </div>
  </section>
}
