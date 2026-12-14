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
      available: req.body.available !== "false" && req.body.available !== false,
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

// toggle or update food availability
const updateFoodAvailability = async (req, res) => {
  const { id, available } = req.body || {};
  if (!id || typeof available !== "boolean") {
    return res.status(400).json({ success: false, message: "Food id and availability boolean are required" });
  }
  try {
    const food = await foodModel.findByIdAndUpdate(
      id,
      { available },
      { returnDocument: "after" }
    );
    if (!food) {
      return res.status(404).json({ success: false, message: "Food item not found" });
    }
    res.json({
      success: true,
      message: available ? "Marked as available" : "Marked as unavailable",
      data: food,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Could not update availability" });
  }
};

export { addFood, listFood, removeFood, updateFoodAvailability };
