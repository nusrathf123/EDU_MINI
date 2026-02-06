import express from "express";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const router = express.Router();

// SIGNUP
router.post("/signup", async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (!global.mongodbConnected) {
      return res.json({ success: false, message: "Authentication service temporarily unavailable. Please try again later." });
    }

    const { name, email, password } = req.body;

    const exist = await User.findOne({ email });
    if (exist) return res.json({ success: false, message: "Email already exists" });

    const hashed = await bcrypt.hash(password, 10);

    const user = new User({ name, email, password: hashed });
    await user.save();

    res.json({ success: true, message: "Signup successful!" });
  } catch (err) {
    console.error("Signup error:", err);
    res.json({ success: false, message: "Error during signup" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    // Check if MongoDB is connected
    if (!global.mongodbConnected) {
      return res.json({ success: false, message: "Authentication service temporarily unavailable. Please try again later." });
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.json({ success: false, message: "User not found" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ success: false, message: "Wrong password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.json({ success: true, token, message: "Login successful" });
  } catch (err) {
    console.error("Login error:", err);
    res.json({ success: false, message: "Login error" });
  }
});

export default router;
