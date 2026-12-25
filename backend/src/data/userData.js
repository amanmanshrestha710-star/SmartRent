
import { pool } from "../config/db.js";

// Get all users without exposing passwords
export const getAllUsers = async () => {
  const result = await pool.query(
    `SELECT id, name, email, phone, role, profile_picture, created_at
     FROM users
     ORDER BY id ASC`
  );

  return result.rows;
};

// Get one user by ID
export const getUserById = async (id) => {
  const result = await pool.query(
    `SELECT id, name, email, phone, role, profile_picture, created_at
     FROM users
     WHERE id = $1`,
    [id]
  );

  return result.rows[0];
};

// Update user details
export const updateUserById = async (id, data) => {
  const allowedFields = ["name", "phone", "role"];

  const fields = Object.keys(data).filter(
    (field) => allowedFields.includes(field)
  );

  if (fields.length === 0) {
    return null;
  }

  const values = fields.map((field) => data[field]);

  const setClause = fields
    .map((field, index) => `${field} = $${index + 1}`)
    .join(", ");

  values.push(id);

  const result = await pool.query(
    `UPDATE users
     SET ${setClause}
     WHERE id = $${values.length}
     RETURNING id, name, email, phone, role, profile_picture, created_at`,
    values
  );

  return result.rows[0];
};

// Delete user
export const deleteUserById = async (id) => {
  const result = await pool.query(
    `DELETE FROM users
     WHERE id = $1
     RETURNING id, name, email, role`,
    [id]
  );

  return result.rows[0];
};
