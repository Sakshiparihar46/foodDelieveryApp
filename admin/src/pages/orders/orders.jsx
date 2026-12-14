import React,{useState,useEffect} from 'react'
import './orders.css'
import axios from 'axios';
import {toast} from 'react-toastify'
import {assets} from '../../assets/assets.js'
import { formatPrice } from '../../utils/price.js'
function Orders({url}) {
  const [orders,setOrders]=useState([]);

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    axios.get(url + "/api/order/list")
      .then(({ data }) => {
        if (!active) return;
        if (data.success) setOrders(data.data);
        else toast.error("Could not load orders");
      })
      .catch(() => {
        if (active) toast.error("Could not load orders");
      });
    return () => { active = false; };
  }, [url, refresh]);

      const statusHandler=async(event,orderId)=>{
       const response=await axios.post(url+"/api/order/status",{
        orderId,
        status:event.target.value
       })
       if(response.data.success){
        setRefresh(value => value + 1);
       }
      }

  return (
    <div className="order add">
      <h3>
        Order Page
      </h3>
      <div className="order-list">
        {orders.map((order,index)=>(
          <div key={index} className="order-item">
            <img src={assets.parcel_icon} />
            <div>
              <p className='order-item-food'>
              {order.items.map((item,index)=>{
              if(index===order.items.length-1){
                return item.name+"x"+item.quantity
              }else{
                 return item.name+"x"+item.quantity+","
              }
            })}
              </p>
               <p className='order-item-name'>
                {order.address.firstName+" "+order.address.lastName}
              </p>
              <div className='order-item-address'>
              <p>{order.address.street+","}</p>
              <p>{order.address.city+", "+order.address.state+", "+order.address.country+", "+order.address.pincode}</p>
              </div>
              <p className='order-item-phone'>
              {order.address.phone}
              </p>
            </div>
            <p>Items:{order.items.length}</p>
            <p>{formatPrice(order.amount)}</p>
            <select onChange={(event)=>statusHandler(event,order._id)}  value={order.status}>
              <option value="Food Processing">Food Processing</option>
              <option value="Out for Delievery">Out for Delievery</option>
              <option value="Delivered">Delivered</option>
            </select>
            
          </div>
        ))}
      </div>
    </div>
  )
}

export default Orders
