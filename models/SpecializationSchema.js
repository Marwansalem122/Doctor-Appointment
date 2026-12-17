import mongoose from "mongoose";

const SpecializationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Please add specialization name"],
      unique: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    image: {
      type: String,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Specialization", SpecializationSchema);
