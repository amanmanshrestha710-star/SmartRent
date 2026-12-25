
import express from "express";

import {
  getProperties,
  getProperty,
  createProperty,
  editProperty,
  removeProperty
} from "../controllers/propertyController.js";

import {
  protect,
  authorize
} from "../middleware/authMiddleware.js";

import {
  uploadPropertyImage,
  validatePropertyImage
} from "../middleware/uploadMiddleware.js";

const router = express.Router();

// Only logged-in users can view properties
router.get(
  "/",
  protect,
  authorize("tenant", "landlord", "admin"),
  getProperties
);

router.get(
  "/:id",
  protect,
  authorize("tenant", "landlord", "admin"),
  getProperty
);

// Only landlords and admins can create properties
router.post(
  "/",
  protect,
  authorize("landlord", "admin"),
  uploadPropertyImage,
  validatePropertyImage,
  createProperty
);

// Only landlords and admins can update properties
router.put(
  "/:id",
  protect,
  authorize("landlord", "admin"),
  uploadPropertyImage,
  validatePropertyImage,
  editProperty
);

// Only landlords and admins can delete properties
router.delete(
  "/:id",
  protect,
  authorize("landlord", "admin"),
  removeProperty
);

export default router;
