import mongoose from "mongoose";

const DoctorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  image: {
    type: String,
    default:
      "https://res.cloudinary.com/dxjzqgq6f/image/upload/v1686940919/doctor-profile-image/default-profile-image-1_ozk0xv.png",
  },
  specialization: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Specialization",
    required: [true, "Please add a specialization"],
  },
  description: {
    type: String,
    required: [true, "Please add a description"],
    maxlength: [500, "Description cannot be more than 500 characters"],
  },
  experienceYears: {
    type: Number,
    required: [true, "Please add years of experience"],
    min: [0, "Experience years cannot be negative"],
    max: [60, "Experience years cannot exceed 60"],
  },
});
const Doctor = mongoose.model("Doctor", DoctorSchema);
export default Doctor;
