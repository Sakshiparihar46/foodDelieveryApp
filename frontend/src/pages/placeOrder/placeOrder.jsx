import React,{useContext, useState} from 'react';
import './placeorder.css';
import { StoreContext } from '../../context/context.jsx';
import axios from "axios";
import { formatPrice, DELIVERY_FEE } from '../../utils'
const PlaceOrder = () => {
  const {getTotalcartAmount,token,food_list,cartItems,url,user,address}=useContext(StoreContext);

  const [data,setData]=useState({
    firstName:"",
    lastName:"",
    email:"",
    street:address,
    state:"",
    city:"",
    pincode:"",
    country:"",
    phone:user?.phone || "",

  });

  const placeOrder=async(event)=>{
   event.preventDefault();
   let orderItems=[];
   food_list.map((item)=>{
    if(cartItems[item._id]>0){
      let itemInfo=item;
      itemInfo["quantity"]=cartItems[item._id];
      orderItems.push(itemInfo);
    }
   })
   let orderData={
    address:data,
    items:orderItems,
    amount:getTotalcartAmount()===0?0:getTotalcartAmount()+DELIVERY_FEE,
   }
   let response=await axios.post(url+"/api/order/place",orderData,{headers:{token}});
   if(response.data.success){
    const {session_url}=response.data;
    window.location.replace(session_url);
   }else{
    alert("error");
   }
  }

  const onChangeHandler=(event)=>{
    const name=event.target.name;
    const value=event.target.value;
    setData(data=>({...data,[name]:value}))
  }


    return (
   <form onSubmit={placeOrder} action="" className='place-order'>
    <div className='place-order-left'>
    <p className="title">Delivery Information</p>
    <div className="multi-fields">
      <input required name='firstName' onChange={onChangeHandler} value={data.firstName} type="text" placeholder='first name' />
      <input  required name='lastName' onChange={onChangeHandler} value={data.lastName}  type="text" placeholder='last name'/>
    </div>
    <input name='email' onChange={onChangeHandler} value={data.email} type="email"  placeholder='email address (optional)' />
    <input  required name='street' onChange={onChangeHandler} value={data.street} type="text" placeholder='Street' />

    <div className="multi-fields">
      <input  required  name='city' onChange={onChangeHandler} value={data.city} type="text" placeholder='City'/>
      <input required   name='state' onChange={onChangeHandler} value={data.state} type="text" placeholder='State'/>
    </div>
    <div className="multi-fields">
      <input required  name='pincode' onChange={onChangeHandler} value={data.pincode}  type="text" placeholder='pincode'/>
      <input required  name='country' onChange={onChangeHandler} value={data.country}  type="text" placeholder='Country'/>
    </div>
    <input  required  name='phone' onChange={onChangeHandler} value={data.phone} type="text" placeholder='Phone' />
    </div>
    <div className="place-order-right">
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
            <button type='submit'>PROCEED TO PAYMENT</button>
        </div>
    </div>
   </form>
  )
}

export default PlaceOrder;
