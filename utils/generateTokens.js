import jwt from "jsonwebtoken";
import crypto from "crypto";

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      role: user.role,
    },
    process.env.ACCESS_TOKEN_SECRET,
    {
      subject: user._id.toString(),
      expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || "15m",
    },
  );
};

export const generateRefreshToken = (user) => {
  const jti = crypto.randomUUID();

  const token = jwt.sign({}, process.env.REFRESH_TOKEN_SECRET, {
    subject: user._id.toString(),
    jwtid: jti,
    expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || "7d",
  });

  return { token, jti };
};
