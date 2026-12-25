
import express from "express";

import {
  register,
  login,
  getMe,
  updateProfile
} from "../controllers/authcontroller.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  uploadProfilePicture,
  validateProfilePicture
} from "../middleware/uploadMiddleware.js";

const router = express.Router();

// User registration with profile picture
router.post(
  "/register",
  uploadProfilePicture,
  validateProfilePicture,
  register
);

// User login
router.post("/login", login);

// Get logged-in user's profile
router.get("/me", protect, getMe);

// Update logged-in user's profile
router.put("/profile", protect, updateProfile);

export default router;
