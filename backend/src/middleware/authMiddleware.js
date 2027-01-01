
import crypto from "crypto";
import { pool } from "../config/db.js";

const signMatches = (value, signature) => {
  const expected = crypto
    .createHmac("sha256", process.env.JWT_SECRET)
    .update(value)
    .digest("base64url");

  if (signature.length !== expected.length) {
    return false;
  }

  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expected)
  );
};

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

  const token = authorization.slice(7);
  const parts = token.split(".");

  if (parts.length !== 3) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token"
    });
  }

  const [header, payload, signature] = parts;

  try {
    const headerObject = JSON.parse(
      Buffer.from(header, "base64url").toString("utf8")
    );

    const payloadObject = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    if (
      headerObject.alg !== "HS256" ||
      !signMatches(`${header}.${payload}`, signature) ||
      !Number.isInteger(payloadObject.id) ||
      payloadObject.id <= 0 ||
      !Number.isInteger(payloadObject.exp) ||
      payloadObject.exp * 1000 <= Date.now()
    ) {
      throw new Error("Invalid token");
    }

    req.user = payloadObject;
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
