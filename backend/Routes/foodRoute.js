import express from "express";
import {addFood, listFood, removeFood, updateFoodAvailability} from "../controllers/foodController.js";
import multer from "multer";

const foodRouter = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

foodRouter.post('/add', upload.single('image'), addFood);
foodRouter.get("/list", listFood);
foodRouter.post("/remove", removeFood);
foodRouter.post("/availability", updateFoodAvailability);
export default foodRouter;