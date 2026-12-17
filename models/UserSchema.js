import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Please add a name"],
    minlength: [2, "Name must be at least 2 characters"],
    maxlength: [50, "Name cannot be more than 50 characters"],
  },
  email: {
    type: String,
    unique: true,
    required: [true, "Please add an email"],
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, "Please add a valid email"],
  },
  password: {
    type: String,
    required: [true, "Please add a password"],
    minlength: 6,
    select: false,
  },
  role: {
    type: String,
    enum: ["user", "doctor", "admin"],
    default: "user",
  },
});

const User = mongoose.model("User", UserSchema);
export default User;
