import React, { useContext,useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom';
import { StoreContext } from '../../context/context';
import './verify.css'
import axios from 'axios';


function Verify() {
    const [searchParams]=useSearchParams();
    const success=searchParams.get("success");
    const orderId=searchParams.get("orderId");
    const {url}=useContext(StoreContext);
    const navigate=useNavigate();

    useEffect(() => {
        async function verifyPayment() {
            const response = await axios.post(url + "/api/order/verify", { success, orderId });
            navigate(response.data.success ? "/myorders" : "/");
        }
        verifyPayment();
    }, [url, success, orderId, navigate]);

  return (
    <div className='verify'>
      <div className="spinner">
        
      </div>
    </div>
  )
}


export default Verify
