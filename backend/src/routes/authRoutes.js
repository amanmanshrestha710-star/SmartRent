
import express from "express";

import {
  register,
  login,
  getMe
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

export default router;
