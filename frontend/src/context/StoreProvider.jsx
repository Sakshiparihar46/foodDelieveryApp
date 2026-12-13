import { useEffect, useState } from "react"
import axios from "axios"
import { StoreContext } from './context.jsx'

const StoreProvider=(props)=>{
    const [cartItems,setCartItems]=useState({});
    const url = import.meta.env.VITE_API_URL || (
        import.meta.env.DEV ? 'http://127.0.0.1:3000' : 'https://fooddelieveryapp-s1jk.onrender.com'
    )
    const [token,setToken]=useState("");
    const [food_list,setFoodList]=useState([])
    const addToCart=async(itemId)=>{
        if(!cartItems[itemId]){
            setCartItems((prev)=>({...prev,[itemId]:1 }))
        }else{
            setCartItems((prev)=>({...prev,[itemId]:prev[itemId]+1}));
        }
        if(token){
            await axios.post(url+"/api/cart/add",{itemId},{headers:{token}})
        }
    }

    const removeFromCart=async(itemId)=>{
        setCartItems((prev)=>({...prev,[itemId]:prev[itemId]-1}));
        if(token){
            await axios.post(url+"/api/cart/remove",{itemId},{headers:{token}});
        }
    }
   const getTotalcartAmount=()=>{
    let totalAmount=0;
    for(const item in cartItems){
        if(cartItems[item]>0){
            const itemInfo=food_list.find((product)=>product._id===item);
            if (!itemInfo) continue;
            totalAmount +=itemInfo.price*cartItems[item];
          }
        }
        return totalAmount;
   }

    useEffect(() => {
        let active = true;
        async function loadData() {
            const menu = await axios.get(url + "/api/food/list");
            if (!active) return;
            setFoodList(menu.data.data);

            const savedToken = localStorage.getItem("token");
            if (!savedToken) return;
            const cart = await axios.post(url + "/api/cart/get", {}, {
                headers: { token: savedToken }
            });
            if (!active) return;
            if (cart.data.success) {
                setToken(savedToken);
                setCartItems(cart.data.cartData);
            } else {
                localStorage.removeItem("token");
            }
        }
        loadData().catch(error => console.error("Could not load menu or cart", error.message));
        return () => { active = false; };
    }, [url]);

    const contextValue={
        food_list,
        cartItems,
        setCartItems,
        addToCart,
        removeFromCart,
        getTotalcartAmount,
        url,
        token,
        setToken
    }
    return (
        <StoreContext.Provider value={contextValue}>
            {props.children}
        </StoreContext.Provider>
    )
}

export default StoreProvider;
