import { useContext, useState } from 'react'
import { X } from 'lucide-react'
import { StoreContext } from '../../context/context'
import FoodItem from '../foodItem/foodItem'
import './foodDisplay.css'

export default function FoodDisplay({ category, query, clear }) {
  const { food_list, menuState, reloadMenu } = useContext(StoreContext)
  const [sort, setSort] = useState('default')
  const dishes = food_list.filter(item => {
    const group = ['Desert', 'Desserts'].includes(item.category) ? 'Deserts' : item.category
    const keywords = [item.name, group, group === 'Deserts' ? 'desserts' : '', item.restaurantName || 'Tomato Kitchen']
    return (category === 'All' || category === group) &&
      keywords.some(text => text.toLowerCase().includes(query.toLowerCase().trim()))
  })
  if (sort !== 'default') dishes.sort((a, b) => sort === 'low' ? a.price - b.price : b.price - a.price)

  const filtered = category !== 'All' || query.trim() !== ''

  return (
    <section className="food-display" id="dishes">
      <div className="row">
        <div className="food-display-title">
          <h2>{query ? 'Search results' : category === 'All' ? 'Explore the menu' : category === 'Deserts' ? 'Desserts' : category}</h2>
          {filtered && (
            <button type="button" className="reset-menu-btn" onClick={clear}>
              <span>Show full menu</span>
              <X size={14} />
            </button>
          )}
        </div>
        <select aria-label="Sort dishes" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="default">Sort by</option>
          <option value="low">Price, low to high</option>
          <option value="high">Price, high to low</option>
        </select>
      </div>
      {menuState === 'loading' && <p className="notice">Loading dishes…</p>}
      {menuState === 'error' && <p className="notice">Menu unavailable. <button className="text-btn" onClick={reloadMenu}>Try again</button></p>}
      {menuState === 'ready' && !dishes.length && <p className="notice">No matching dishes. <button className="text-btn" onClick={clear}>Show all</button></p>}
      <div className="food-display-list">{dishes.map(item => <FoodItem key={item._id} item={item} />)}</div>
    </section>
  )
}
