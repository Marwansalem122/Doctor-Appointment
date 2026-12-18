import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import user from "./routes/user.js";
import doctor from "./routes/doctor.js";
import path from "path";

const app = express();

app.use(express.json());
dotenv.config();
app.use(cors());
app.use("/user", user);

app.use("/doctors", doctor);

app.use("/uploads", express.static(path.resolve("uploads")));

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
