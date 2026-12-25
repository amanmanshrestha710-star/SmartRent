
import express from "express";
import {
  getUsers,
  getUser,
  updateUser,
  deleteUser
} from "../controllers/adminController.js";

import {
  protect,
  authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All routes require admin authentication
router.use(protect, authorize("admin"));

// View all users
router.get("/users", getUsers);

// View one user
router.get("/users/:id", getUser);

// Update user
router.put("/users/:id", updateUser);

// Delete user
router.delete("/users/:id", deleteUser);

export default router;
