import { jwtVerify } from "jose";
import dotenv from "dotenv";
import User from "../models/User.js";
import { JWT_SECRET } from "../utils/getJwtSecret.js";

dotenv.config();

// Function to check the token in the header
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    // The token is sent like this (Bearer token)
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401);
      throw new Error("Not authorized, no token");
    }

    // To get the token, [Bearer, Token]
    const token = authHeader.split(" ")[1];
    const { payload } = await jwtVerify(token, JWT_SECRET);

    // Get the user and select certain fields like _id, name and email
    const user = await User.findById(payload.userId).select("_id name email");

    if (!user) {
      res.status(401);
      throw new Error("User not found");
    }

    req.user = user;
    next();
  } catch (err) {
    console.error(err);
    res.status(401);
    next(new Error("Not authorized, token failed"));
  }
};
