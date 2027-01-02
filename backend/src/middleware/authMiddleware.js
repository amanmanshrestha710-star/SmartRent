import { pool } from "../config/db.js";
import { verifyToken } from "../utils/token.js";

// Verify authentication token
export const protect = (req, res, next) => {
  if (!process.env.JWT_SECRET) {
    return res.status(503).json({
      success: false,
      message: "Authentication is not configured"
    });
  }

  const authorization = req.get("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "Not authorized"
    });
  }

  try {
    const token = authorization.slice(7);

    req.user = verifyToken(token);

    next();
  } catch {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }
};

// Check current database role of logged-in user
export const authorize = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Authentication required"
        });
      }

      const result = await pool.query(
        "SELECT role FROM users WHERE id = $1",
        [req.user.id]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: "User account not found"
        });
      }

      const currentRole = result.rows[0].role;

      if (!allowedRoles.includes(currentRole)) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to perform this action"
        });
      }

      req.user.role = currentRole;
      next();
    } catch (error) {
      next(error);
    }
  };
};