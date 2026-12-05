import jwt from "jsonwebtoken";

const getAccessExpires = () => process.env.JWT_ACCESS_EXPIRES?.trim() || "15m";
const getRefreshExpires = () => process.env.JWT_REFRESH_EXPIRES?.trim() || "7d";
const getRefreshSecret = () =>
  process.env.JWT_REFRESH_SECRET?.trim() || process.env.JWT_SECRET;

export const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: getAccessExpires(),
  });

export const signRefreshToken = (payload) =>
  jwt.sign(payload, getRefreshSecret(), {
    expiresIn: getRefreshExpires(),
  });

export const signAdminToken = () =>
  jwt.sign(
    {
      email: process.env.ADMIN_EMAIL,
      role: "admin",
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );

// Verify Access Token
export const verifyToken = (token) => jwt.verify(token, process.env.JWT_SECRET);

// Verify Refresh Token
export const verifyRefreshToken = (token) =>
  jwt.verify(token, getRefreshSecret());
