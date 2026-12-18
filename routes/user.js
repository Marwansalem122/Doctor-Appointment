import express from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

import User from "../models/UserSchema.js";
import RefreshToken from "../models/RefreshToken.js";

import {
  generateAccessToken,
  generateRefreshToken,
} from "../utils/generateTokens.js";

import hashToken from "../utils/hasToken.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Validate input
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // 2. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Check existing user
    const userExists = await User.findOne({
      email: normalizedEmail,
    });

    if (userExists) {
      return res.status(409).json({
        message: "User already exists",
      });
    }

    // 4. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 5. Create and save user
    const newUser = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    await newUser.save();

    // 6. Generate tokens
    const accessToken = generateAccessToken(newUser);

    const { token: refreshToken } = generateRefreshToken(newUser);

    // 7. Hash refresh token
    const tokenHash = hashToken(refreshToken);

    // 8. Decode expiration
    const decoded = jwt.decode(refreshToken);

    // 9. Save refresh token hash
    await RefreshToken.create({
      user: newUser._id,
      tokenHash,
      expiresAt: new Date(decoded.exp * 1000),
    });

    // 10. Send response
    return res.status(201).json({
      message: "User registered successfully",
      accessToken,
      refreshToken,
      user: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    console.error("Register error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

router.post("/signin", async (req, res) => {
  try {
    const { email, password } = req.body;
    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    // 2. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 3. Check  user
    const user = await User.findOne({
      email: normalizedEmail,
    }).select("+password");
    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }
    // 4. compare password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }
    // 6. Generate access token
    const accessToken = generateAccessToken(user);

    // 7. Generate refresh token
    const { token: refreshToken } = generateRefreshToken(user);

    // 8. Hash refresh token
    const tokenHash = hashToken(refreshToken);

    // 9. Decode refresh token to get expiration
    const decoded = jwt.decode(refreshToken);

    // 10. Save refresh token in database
    await RefreshToken.create({
      user: user._id,
      tokenHash,
      expiresAt: new Date(decoded.exp * 1000),
    });

    // 11. Send response
    return res.status(200).json({
      message: "Login successful",
      accessToken,
      refreshToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Signin error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});
// Get all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password");

    return res.json(users);
  } catch (error) {
    console.error("Fetch users error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
});

export default router;
