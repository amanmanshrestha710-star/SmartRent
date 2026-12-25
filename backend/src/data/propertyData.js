
import { pool } from "../config/db.js";

// Get all properties
export const getAllProperties = async () => {
  const result = await pool.query(
    "SELECT * FROM properties ORDER BY id ASC"
  );

  return result.rows;
};

// Get property by ID
export const getPropertyById = async (id) => {
  const result = await pool.query(
    "SELECT * FROM properties WHERE id = $1",
    [id]
  );

  return result.rows[0];
};

// Add a new property with landlord ownership and image
export const addProperty = async (property) => {
  const {
    title,
    location,
    price,
    bedrooms,
    description,
    owner_id,
    image_url
  } = property;

  const result = await pool.query(
    `INSERT INTO properties
    (title, location, price, bedrooms, description, owner_id, image_url)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      title,
      location,
      price,
      bedrooms,
      description || "",
      owner_id,
      image_url || null
    ]
  );

  return result.rows[0];
};

// Update property
export const updateProperty = async (id, data) => {
  const allowedFields = [
    "title",
    "location",
    "price",
    "bedrooms",
    "description",
    "available",
    "image_url"
  ];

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
    `UPDATE properties
    SET ${setClause}
    WHERE id = $${values.length}
    RETURNING *`,
    values
  );

  return result.rows[0];
};

// Delete property
export const deleteProperty = async (id) => {
  const result = await pool.query(
    "DELETE FROM properties WHERE id = $1 RETURNING *",
    [id]
  );

  return result.rows[0];
};
