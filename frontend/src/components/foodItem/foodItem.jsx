import { useContext } from 'react'
import { Clock, Minus, Plus, Store } from 'lucide-react'
import { StoreContext } from '../../context/context'
import { formatPrice } from '../../utils'
import './foodItem.css'

export default function FoodItem({ item }) {
  const { url, cartItems, addToCart, removeFromCart } = useContext(StoreContext)
  const { _id, name, description, image, price, category, restaurantName, available } = item
  const isAvailable = available !== false
  const qty = cartItems[_id] || 0
  const imgSrc = image?.startsWith('http') ? image : `${url}/images/${image}`
  const displayCategory = ['Desert', 'Desserts'].includes(category) ? 'Desserts' : category

  return (
    <article className={`dish ${!isAvailable ? 'dish-unavailable' : ''}`}>
      <div className="dish-photo">
        <img src={imgSrc} alt={name} loading="lazy" />
        <div className="dish-photo-top">
          {displayCategory && <span className="dish-cat-pill">{displayCategory}</span>}
          {isAvailable && (
            <span className="dish-time-pill">
              <Clock size={11} /> 25–30 min
            </span>
          )}
        </div>
        {!isAvailable && (
          <div className="sold-out-overlay">
            <span>Currently Unavailable</span>
          </div>
        )}
      </div>

      <div className="dish-body">
        <h3 className="dish-title">{name}</h3>
        <p className="dish-desc">{description}</p>
        <p className={`dish-kitchen ${!isAvailable ? 'unavail' : ''}`}>
          <Store size={13} />
          <span>{isAvailable ? (restaurantName || 'Tomato Kitchen') : 'Not accepting orders right now'}</span>
        </p>

        <div className="dish-footer">
          <div className="dish-price">
            <small>Price</small>
            <b>{formatPrice(price)}</b>
          </div>

          <div className="dish-cta">
            {qty > 0 ? (
              <div className="dish-stepper" aria-label={`Quantity for ${name}`}>
                <button type="button" aria-label={`Remove ${name}`} onClick={() => removeFromCart(_id)}>
                  <Minus size={14} />
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  disabled={!isAvailable}
                  aria-label={`Add ${name}`}
                  onClick={() => addToCart(_id)}
                >
                  <Plus size={14} />
                </button>
              </div>
            ) : isAvailable ? (
              <button type="button" className="dish-add-btn" aria-label={`Add ${name}`} onClick={() => addToCart(_id)}>
                <Plus size={15} />
                <span>Add</span>
              </button>
            ) : (
              <span className="dish-sold-pill">Unavailable</span>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}
