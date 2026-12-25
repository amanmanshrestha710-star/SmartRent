
import express from "express";

import {
  register,
  login,
  getMe,
  updateProfile,
  updateProfilePicture
} from "../controllers/authcontroller.js";

import { protect } from "../middleware/authMiddleware.js";

import {
  uploadProfilePicture,
  validateProfilePicture
} from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.post(
  "/register",
  uploadProfilePicture,
  validateProfilePicture,
  register
);

router.post("/login", login);
router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);

router.put(
  "/profile-picture",
  protect,
  uploadProfilePicture,
  validateProfilePicture,
  updateProfilePicture
);

export default router;
