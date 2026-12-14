import { useContext } from 'react'
import { Minus, Plus } from 'lucide-react'
import { StoreContext } from '../../context/context'
import './foodItem.css'
import { formatPrice } from '../../utils'

export default function FoodItem({ item }) {
  const { cartItems, addToCart, removeFromCart } = useContext(StoreContext)
  const { _id, name, description, image, price, restaurantName } = item
  const qty = cartItems[_id] || 0
  return <article className="dish">
    <div className="dish-photo">
      <img src={image} alt={name} loading="lazy" />
      <div className="quantity">
        {qty > 0 && <>
          <button type="button" className="remove" aria-label={'Remove ' + name} onClick={() => removeFromCart(_id)}><Minus size={17}/></button>
          <span>{qty}</span>
        </>}
        <button type="button" className="add-one" aria-label={'Add ' + name} onClick={() => addToCart(_id)}>{!qty && 'Add'}<Plus size={17}/></button>
      </div>
    </div>
    <div className="row"><h3>{name}</h3><b>{formatPrice(price)}</b></div>
    <p className="dish-desc">{description}</p>
    <p>{restaurantName || 'Tomato Kitchen'}</p>
  </article>
}
