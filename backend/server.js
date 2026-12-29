
import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { connectDB } from "./src/config/db.js";

import propertyRoutes from "./src/routes/propertyRoutes.js";

import logger from "./src/middleware/logger.js";
import notFound from "./src/middleware/notFound.js";
import errorHandler from "./src/middleware/errorHandler.js";

import authRoutes from "./src/routes/authRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import path from "path";
import { fileURLToPath } from "url";
import messageRoutes from "./src/routes/messageRoutes.js";
dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json());
app.use(logger);

// Serve uploaded profile pictures
app.use(
  "/uploads",
  express.static(path.join(__dirname, "uploads"))
);

// Home route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to Smart Rent API"
  });
});

// Property routes
app.use("/api/properties", propertyRoutes);

// Authentication routes
app.use("/api/auth", authRoutes);

// Admin user management routes
app.use("/api/admin", adminRoutes);

// Tenant and landlord messaging routes
app.use("/api/messages", messageRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

// Server configuration
const PORT = process.env.PORT || 5000;

// Connect database and start server
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Smart Rent server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
