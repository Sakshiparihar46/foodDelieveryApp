import React,{useContext,useState,useEffect} from 'react';
import './myorders.css';
import {StoreContext} from '../../context/context.jsx'
import {assets} from "../../assets/assets.js";
import axios from 'axios';


function MyOrders() {
  const {url,token}=useContext(StoreContext);
  const [data,setData]=useState([]);

  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    if (!token) return;
    let active = true;
    axios.post(url + "/api/order/userorders", {}, { headers: { token } })
      .then(({ data }) => {
        if (active && data.success) setData(data.data);
      });
    return () => { active = false; };
  }, [token, url, refresh]);
  return (

    <div className='my-orders'>
      <h2>
        My Orders
      </h2>
      <div className="container">
      {data.map((order,index) =>{
        return (
          <div key={index} className="my-orders-order">
            <img src={assets.order_icon} alt="" />
            <p>{order.items.map((item,index)=>{
              if(index===order.items.length-1){
                return item.name+"x"+item.quantity
              }else{
                 return item.name+"x"+item.quantity+","
              }
            })}</p>
            <p>${order.amount}.00</p>
            <p>Items:{order.items.length}</p>
            <p><span>&#x25cf;</span><b> {order.status}</b></p>
            <button onClick={() => setRefresh(value => value + 1)}>
              Track order
            </button>
            
          </div>
        )
      })}
      </div>
      
    </div>
  )
}

export default MyOrders;
