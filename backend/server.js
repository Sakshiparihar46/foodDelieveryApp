import express from 'express'
import cors from 'cors'
import { connectDB }from"./config/db.js";
import foodRouter from './Routes/foodRoute.js';
import dotenv from "dotenv";
dotenv.config();
import userRouter from './Routes/userRoute.js';
import cartRouter from './Routes/cartRoute.js';
import orderRouter from './Routes/orderRoute.js';
import partnerRouter from './Routes/partnerRoute.js';
import adminRouter from './Routes/adminRoute.js';
import { ensureUserIndexes } from './models/userModel.js';


const app=express();
const port = process.env.PORT || 3000;

// body parsers for POST data
app.use(express.json());// parse application/json
app.use(express.urlencoded({ extended: true }));
app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    process.env.ADMIN_URL,
    "https://food-delievery-app-cmfj.vercel.app",
    "https://food-delievery-app-o7w1.vercel.app",
    "https://food-delievery-app-j5hq.vercel.app",
    "https://food-delievery-app-p3jw.vercel.app",
  ].filter(Boolean),
  credentials: true
}));

//db connection
await connectDB();
await ensureUserIndexes();

//api endpoints
app.use("/api/food",foodRouter);
app.use("/api/user",userRouter);
app.use("/api/cart",cartRouter);
app.use("/api/order",orderRouter);
app.use("/api/partner",partnerRouter);
app.use("/api/admin",adminRouter);

app.get("/",(req,res)=>{
    res.send("hello user");
});
app.listen(port, process.env.HOST, ()=>{
    console.log(`server is listening on port ${port}`);
});

