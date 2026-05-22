import foodModel from "../models/foodModel.js";
import cloudinary from "../config/cloudinaryConfig.js";
import { Readable } from "stream";

const uploadToCloudinary = (buffer) => {
  return new Promise((resolve, reject) => {
    const readable = new Readable();
    readable.push(buffer);
    readable.push(null);

    const stream = cloudinary.uploader.upload_stream(
      { folder: "food_app", resource_type: "image" },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    readable.pipe(stream);
  });
};

//add food item
const addFood = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "Image file is required" });
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer);
    const food = new foodModel({
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      category: req.body.category,
      image: uploadResult.secure_url,
      imagePublicId: uploadResult.public_id,
    });

    await food.save();
    res.json({ success: true, message: "food added" });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "food is not added" });
  }
};

//all food list
const listFood = async (req, res) => {
  try {
    const foods = await foodModel.find({});
    res.json({ success: true, data: foods });
  } catch (err) {
    console.log(err);
    res.json({ success: false, message: err });
  }
};

//remove food item
const removeFood = async (req, res) => {
  try {
    const food = await foodModel.findById(req.body.id);
    if (food?.imagePublicId) {
      await cloudinary.uploader.destroy(food.imagePublicId);
    }
    await foodModel.findByIdAndDelete(req.body.id);
    res.json({ success: true, message: "removed" });
  } catch (err) {
    console.log(err);
    res.json({ success: false, message: "not removed successfully" });
  }
};

export { addFood, listFood, removeFood };
