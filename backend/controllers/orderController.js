import orderModel from "../models/OrderModel.js";  
import userModel from "../models/userModel.js";
import  Stripe  from 'stripe';
import dotenv from "dotenv";
dotenv.config();
const stripe =new Stripe(process.env.STRIPE_SECRET_KEY);

//placing user Order 
const placeOrder=async (req,res)=>{
    const frontend_url = process.env.FRONTEND_URL || "https://food-delievery-app-cmfj.vercel.app";
    const paymentMethod = req.body?.paymentMethod === "cod" ? "cod" : "online";
    try{
        const newOrder=new orderModel({
            userId:req.body.userId,
            items:req.body.items,
            amount:req.body.amount,
            address:req.body.address,
            paymentMethod,
            payment:false
        })
        await newOrder.save();
        await userModel.findByIdAndUpdate(req.body.userId,{cartData:{}});

        if(paymentMethod==="cod"){
            return res.json({
                success:true,
                cod:true,
                orderId:newOrder._id,
                message:"Order placed with Cash on Delivery"
            });
        }

        const line_items=req.body.items.map((item)=>({
            price_data:{
                currency:"inr",
                product_data:{
                    name:item.name
                },
                unit_amount:Math.round(item.price*100)
            },
            quantity:item.quantity
        }))

        line_items.push({
            price_data:{
                currency:"inr",
                product_data:{
                    name:"Delievery charges"
                },
                unit_amount:20*100
            },
            quantity:1
        })

        const session=await stripe.checkout.sessions.create({
            line_items:line_items,
            mode:"payment",
            success_url:`${frontend_url}/verify?success=true&orderId=${newOrder._id}`,
            cancel_url:`${frontend_url}/verify?success=false&orderId=${newOrder._id}`,
        })
        res.json({success:true,session_url:session.url})
    }catch(err){
        console.log(err);
        res.json({success:false,message:"error"});
         
    }
}


const verifyOrder=async(req,res)=>{
    const {orderId,success}=req.body;
    try{
        if(success=="true"){
            await orderModel.findByIdAndUpdate(orderId,{payment:true});
            res.json({success:true,message:"paid"});
        }
        else{
            await orderModel.findByIdAndDelete(orderId);
            res.json({success:false,message:"payment is failed"});
        }
    }catch(err){
        console.log(err);
        res.json({success:false,message:"error"});
    }
}

//userOrder 
const userOrders=async(req,res)=>{
    try{
        const orders=await orderModel.find({userId:req.body.userId});
        res.json({success:true,data:orders});
    }catch(err){
        console.log("error");
        res.json({success:false,message:"error"});
    }
}

//Listing orders for admin panel
const listOrders=async(req,res)=>{
try{
    const orders=await orderModel.find({});
    res.json({success:true,data:orders});
}catch(err){
    console.log(err);
    res.json({success:false,message:"error"});
}
}

//api for updating order status
const updateStatus =async(req,res)=>{
try{
    const order = await orderModel.findById(req.body.orderId);
    if(!order){
        return res.status(404).json({success:false,message:"order not found"});
    }
    const update = { status: req.body.status };
    if(order.paymentMethod === "cod" && req.body.status === "Delivered"){
        update.payment = true;
    }
    await orderModel.findByIdAndUpdate(req.body.orderId, update);
    res.json({success:true,message:"status updated"})
}catch(err){
    console.log(err);
    res.json({success:false,message:"error"});
}
}

export {placeOrder,verifyOrder,userOrders,listOrders,updateStatus};