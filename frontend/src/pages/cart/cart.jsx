import React,{ useContext} from "react";
import './cart.css'
import {StoreContext} from '../../context/context';
import {useNavigate} from 'react-router-dom'
import { formatPrice, DELIVERY_FEE } from '../../utils'

const Cart=()=>{

    const {cartItems,food_list,removeFromCart,getTotalcartAmount}=useContext(StoreContext);
    const navigate=useNavigate();
    return(
         <div className='cart'>
      <div className="cart-items">
        <div className="cart-items-title">
            <p>Items</p>
            <p>Title</p>
            <p>Price</p>
            <p>Quantity</p>
            <p>Total</p>
            <p>Remove</p>
        </div>
        <br />
        <hr />
        {food_list.map((item)=>{
            if(cartItems[item._id]>0){
                return(
                    <div key={item._id}>
                        <div className="cart-items-title cart-items-item">
                    <img src={item.image} alt="" />
                    <p>{item.name}</p>
                    <p>{formatPrice(item.price)}</p>
                    <p>{cartItems[item._id]}</p>
                    <p>{formatPrice(item.price*cartItems[item._id])}</p>
                    <p onClick={()=>removeFromCart(item._id)} className="cross">X</p>
                </div><hr />
                    </div>
                
                )
            }
        })}
      </div>
      <div className="cart-bottom">
        <div className="cart-total">
            <h2>Cart Totals</h2>
            <div>
                <div className="cart-total-details">
                <p>SubTotal</p>
                <p>{formatPrice(getTotalcartAmount())}</p>
            </div>
                <hr />
            <div className="cart-total-details">
                <p>Delivery Fee</p>
                <p>{formatPrice(getTotalcartAmount()===0?0:DELIVERY_FEE)}</p>
            </div>
                <hr />
            <div className="cart-total-details">
                <b>Total</b>
                <p>{formatPrice(getTotalcartAmount()===0?0:getTotalcartAmount()+DELIVERY_FEE)}</p>
            </div>
        </div>
            <button onClick={()=>navigate('/order')}>PROCEED TO CHECKOUT</button>
        </div>
      <div className="cart-promocode">
        <div>
            <p>if you have to promo code,Enter it here</p>
            <div className="cart-promocode-input">
                <input type="text" placeholder="promo code"/>
                <button>submit</button>
            </div>
      </div>
      </div>
    </div>
    </div>
    )
}
export default Cart;
