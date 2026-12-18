import express from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import upload from "../config/multer.js";

import User from "../models/UserSchema.js";
import DoctorProfile from "../models/DoctorSchema.js";
import Specialization from "../models/SpecializationSchema.js";

const router = express.Router();

router.post("/", upload.single("image"), async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const {
      name,
      email,
      password,
      specialization,
      description,
      experienceYears,
    } = req.body;
    const image = req.file ? req.file.filename : null;

    // 1. Validate required fields
    if (
      !name ||
      !email ||
      !password ||
      !specialization ||
      !description ||
      experienceYears === undefined
    ) {
      return res.status(400).json({
        message: "All required fields must be provided",
      });
    }

    // 2. Validate image
    if (!image) {
      return res.status(400).json({
        message: "Doctor image is required",
      });
    }

    // 3. Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // 4. Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    // 5. Validate specialization ID
    if (!mongoose.isValidObjectId(specialization)) {
      return res.status(400).json({
        message: "Invalid specialization ID",
      });
    }

    // 6. Check specialization
    const specializationExists = await Specialization.findOne({
      _id: specialization,
      isActive: true,
    });

    if (!specializationExists) {
      return res.status(404).json({
        message: "Specialization not found or inactive",
      });
    }

    // 7. Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    let createdDoctor;

    // 8. Create User and Doctor Profile
    await session.withTransaction(async () => {
      const [newUser] = await User.create(
        [
          {
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            role: "doctor",
          },
        ],
        { session },
      );

      const [doctorProfile] = await DoctorProfile.create(
        [
          {
            user: newUser._id,
            specialization,
            description,
            experienceYears: Number(experienceYears),
            image,
          },
        ],
        { session },
      );
      createdDoctor = doctorProfile;
    });

    // 9. Return created doctor
    const doctor = await DoctorProfile.findById(createdDoctor._id)
      .populate("user", "name email role")
      .populate("specialization");

    return res.status(201).json({
      message: "Doctor created successfully",
      doctor,
    });
  } catch (error) {
    console.error("Create doctor error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Email already exists",
      });
    }

    return res.status(500).json({
      message: "Internal server error",
    });
  } finally {
    await session.endSession();
  }
});

router.get("/", async (req, res) => {
  try {
    const doctors = await DoctorProfile.find()
      .populate("user", "name email role")
      .populate("specialization");

    return res.status(200).json({
      success: true,
      results: doctors.length,
      doctors,
    });
  } catch (error) {
    console.error("Get all doctors error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Validate MongoDB ObjectId
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    const doctor = await DoctorProfile.findById(id)
      .populate("user", "name email role")
      .populate("specialization");

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    return res.status(200).json({
      success: true,
      doctor,
    });
  } catch (error) {
    console.error("Get doctor by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
});
export default router;
