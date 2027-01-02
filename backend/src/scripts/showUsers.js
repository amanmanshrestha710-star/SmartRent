
import { pool } from "../config/db.js";

const showUsers = async () => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, role, created_at
       FROM users
       ORDER BY id ASC`
    );

    console.log("\n--- SMART RENT REGISTERED USERS ---");
    console.table(result.rows);
    console.log(`Total users: ${result.rows.length}`);
  } catch (error) {
    console.error("Unable to retrieve users:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

await showUsers();
