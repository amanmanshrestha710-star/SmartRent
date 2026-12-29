
import { pool } from "../config/db.js";

// Create or retrieve a conversation for a property
export const createConversation = async (
  propertyId,
  tenantId
) => {
  const result = await pool.query(
    `SELECT
        p.id AS property_id,
        p.title AS property_title,
        p.owner_id AS landlord_id
     FROM properties p
     WHERE p.id = $1
       AND p.available = TRUE`,
    [propertyId]
  );

  const property = result.rows[0];

  if (!property) {
    return null;
  }

  if (Number(property.landlord_id) === Number(tenantId)) {
    return { selfOwned: true };
  }

  const conversation = await pool.query(
    `INSERT INTO conversations (
        property_id,
        property_title,
        tenant_id,
        landlord_id
     )
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (property_id, tenant_id)
     DO UPDATE SET updated_at = CURRENT_TIMESTAMP
     RETURNING *`,
    [
      property.property_id,
      property.property_title,
      tenantId,
      property.landlord_id
    ]
  );

  return conversation.rows[0];
};

// Get conversations belonging to a user
export const getUserConversations = async (userId) => {
  const result = await pool.query(
    `SELECT
        c.*,
        tenant.name AS tenant_name,
        landlord.name AS landlord_name,
        (
          SELECT m.message_text
          FROM messages m
          WHERE m.conversation_id = c.id
          ORDER BY m.created_at DESC, m.id DESC
          LIMIT 1
        ) AS last_message,
        (
          SELECT COUNT(*)::INTEGER
          FROM messages m
          WHERE m.conversation_id = c.id
            AND m.sender_id <> $1
            AND m.read_at IS NULL
        ) AS unread_count
     FROM conversations c
     JOIN users tenant ON tenant.id = c.tenant_id
     JOIN users landlord ON landlord.id = c.landlord_id
     WHERE c.tenant_id = $1 OR c.landlord_id = $1
     ORDER BY c.updated_at DESC, c.id DESC`,
    [userId]
  );

  return result.rows;
};

// Get one conversation if user is a participant
export const getConversationById = async (
  conversationId,
  userId
) => {
  const result = await pool.query(
    `SELECT *
     FROM conversations
     WHERE id = $1
       AND (tenant_id = $2 OR landlord_id = $2)`,
    [conversationId, userId]
  );

  return result.rows[0];
};

// Get messages in a conversation
export const getConversationMessages = async (
  conversationId
) => {
  const result = await pool.query(
    `SELECT
        m.id,
        m.conversation_id,
        m.sender_id,
        u.name AS sender_name,
        m.message_text,
        m.read_at,
        m.created_at
     FROM messages m
     JOIN users u ON u.id = m.sender_id
     WHERE m.conversation_id = $1
     ORDER BY m.created_at ASC, m.id ASC`,
    [conversationId]
  );

  return result.rows;
};

// Send a message
export const createMessage = async (
  conversationId,
  senderId,
  messageText
) => {
  const result = await pool.query(
    `INSERT INTO messages (
        conversation_id,
        sender_id,
        message_text
     )
     VALUES ($1, $2, $3)
     RETURNING *`,
    [conversationId, senderId, messageText]
  );

  await pool.query(
    `UPDATE conversations
     SET updated_at = CURRENT_TIMESTAMP
     WHERE id = $1`,
    [conversationId]
  );

  return result.rows[0];
};

// Mark received messages as read
export const markMessagesAsRead = async (
  conversationId,
  userId
) => {
  const result = await pool.query(
    `UPDATE messages
     SET read_at = CURRENT_TIMESTAMP
     WHERE conversation_id = $1
       AND sender_id <> $2
       AND read_at IS NULL
     RETURNING id`,
    [conversationId, userId]
  );

  return result.rowCount;
};
