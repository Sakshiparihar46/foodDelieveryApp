import React,{useContext} from 'react'
import './foodDisplay.css'
import { StoreContext } from '../../context/context'
import FoodItem from '../foodItem/foodItem';
function FoodDisplay({category}) {
    const {food_list}=useContext(StoreContext);

  return (
    <div className='food-display' id='food-display'>
        <h2>Top dishes near you</h2>
        <div className='food-display-list'>
          {food_list.filter(item => category === "All" || item.category === category).map(item => {
            return <FoodItem  key={item._id} id={item._id} name={item.name} description={item.description} price={item.price} image={item.image}/>
          })}
        </div>
      
    </div>
  )
}

export default FoodDisplay;
