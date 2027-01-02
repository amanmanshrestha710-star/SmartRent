import dotenv from "dotenv";
import pg from "pg";

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME || "smart_rent",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000
});

// Handle unexpected errors on idle database clients
pool.on("error", (error) => {
  console.error("Unexpected PostgreSQL pool error:", error.message);
});

// Check database connection
export const connectDB = async () => {
  try {
    const result = await pool.query(
      "SELECT NOW() AS current_time"
    );

    console.log(
      "PostgreSQL connected successfully:",
      result.rows[0].current_time
    );
  } catch (error) {
    console.error("Database connection error:", error.message);
    throw error;
  }
};