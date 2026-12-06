
import express from "express";

import {
  getProperties,
  getProperty,
  createProperty,
  editProperty,
  removeProperty
} from "../controllers/propertyController.js";

const router = express.Router();

router.get("/", getProperties);

router.get("/:id", getProperty);

router.post("/", createProperty);

router.put("/:id", editProperty);

router.delete("/:id", removeProperty);

export default router;
