import mongoose from "mongoose";

const SpecializationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add specialization name"],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [2, "Specialization name is too short"],
      maxlength: [100, "Specialization name cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
      default: "",
    },

    image: {
      type: String,
      default: "",
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Specialization", SpecializationSchema);
