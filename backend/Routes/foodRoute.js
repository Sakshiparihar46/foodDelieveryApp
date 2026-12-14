import express from "express";
import {addFood, listFood, removeFood, updateFoodAvailability} from "../controllers/foodController.js";
import adminAuth from "../middleware/adminAuth.js";
import multer from "multer";

const foodRouter = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

foodRouter.post('/add', adminAuth, upload.single('image'), addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/remove", adminAuth, removeFood);
foodRouter.post("/availability", adminAuth, updateFoodAvailability);
export default foodRouter;