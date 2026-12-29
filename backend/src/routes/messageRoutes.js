
import express from "express";

import {
  startConversation,
  getConversations,
  getMessages,
  sendMessage,
  markAsRead
} from "../controllers/messageController.js";

import {
  protect,
  authorize
} from "../middleware/authMiddleware.js";

const router = express.Router();

// All messaging routes require authentication
router.use(protect);
router.use(authorize("tenant", "landlord"));

// Start a conversation about a property
router.post("/", startConversation);

// Get logged-in user's conversations
router.get("/", getConversations);

// Get messages from a conversation
router.get("/:id", getMessages);

// Send a message
router.post("/:id/messages", sendMessage);

// Mark received messages as read
router.patch("/:id/read", markAsRead);

export default router;
