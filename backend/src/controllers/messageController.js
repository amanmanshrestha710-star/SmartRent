
import {
  createConversation,
  getUserConversations,
  getConversationById,
  getConversationMessages,
  createMessage,
  markMessagesAsRead
} from "../data/messageData.js";

// Create a conversation for a property
export const startConversation = async (req, res, next) => {
  try {
    const propertyId = Number(req.body.property_id);

    if (!Number.isInteger(propertyId) || propertyId <= 0) {
      return res.status(400).json({
        success: false,
        message: "A valid property ID is required"
      });
    }

    const conversation = await createConversation(
      propertyId,
      req.user.id
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Property not found or unavailable"
      });
    }

    if (conversation.selfOwned) {
      return res.status(403).json({
        success: false,
        message: "You cannot message yourself about your own property"
      });
    }

    res.status(201).json({
      success: true,
      message: "Conversation started successfully",
      data: conversation
    });
  } catch (error) {
    next(error);
  }
};

// Get all conversations for the logged-in user
export const getConversations = async (req, res, next) => {
  try {
    const conversations = await getUserConversations(req.user.id);

    res.status(200).json({
      success: true,
      count: conversations.length,
      data: conversations
    });
  } catch (error) {
    next(error);
  }
};

// Get messages from one conversation
export const getMessages = async (req, res, next) => {
  try {
    const conversationId = Number(req.params.id);

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    const conversation = await getConversationById(
      conversationId,
      req.user.id
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    const messages = await getConversationMessages(conversationId);

    res.status(200).json({
      success: true,
      count: messages.length,
      data: messages
    });
  } catch (error) {
    next(error);
  }
};

// Send a message
export const sendMessage = async (req, res, next) => {
  try {
    const conversationId = Number(req.params.id);
    const { message_text } = req.body;

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    if (
      typeof message_text !== "string" ||
      !message_text.trim() ||
      message_text.trim().length > 5000
    ) {
      return res.status(400).json({
        success: false,
        message: "Message must contain between 1 and 5000 characters"
      });
    }

    const conversation = await getConversationById(
      conversationId,
      req.user.id
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    const message = await createMessage(
      conversationId,
      req.user.id,
      message_text.trim()
    );

    res.status(201).json({
      success: true,
      message: "Message sent successfully",
      data: message
    });
  } catch (error) {
    next(error);
  }
};

// Mark received messages as read
export const markAsRead = async (req, res, next) => {
  try {
    const conversationId = Number(req.params.id);

    if (!Number.isInteger(conversationId) || conversationId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid conversation ID"
      });
    }

    const conversation = await getConversationById(
      conversationId,
      req.user.id
    );

    if (!conversation) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found"
      });
    }

    const updatedCount = await markMessagesAsRead(
      conversationId,
      req.user.id
    );

    res.status(200).json({
      success: true,
      message: "Messages marked as read",
      updated_count: updatedCount
    });
  } catch (error) {
    next(error);
  }
};
