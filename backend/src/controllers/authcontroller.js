
import crypto from "crypto";
import fs from "fs/promises";
import { promisify } from "util";
import { pool } from "../config/db.js";
import path from "path";
import { uploadDirectory } from "../middleware/uploadMiddleware.js";

const scrypt = promisify(crypto.scrypt);

const removeUploadedFile = async (file) => {
  if (file?.path) {
    await fs.unlink(file.path).catch(() => {});
  }
};

const hashPassword = async (password) => {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = await scrypt(password, salt, 64);

  return `${salt}:${derivedKey.toString("hex")}`;
};

const verifyPassword = async (password, storedPassword) => {
  const [salt, key] = storedPassword.split(":");

  if (!salt || !key) return false;

  const derivedKey = await scrypt(password, salt, 64);
  const storedKey = Buffer.from(key, "hex");

  return (
    storedKey.length === derivedKey.length &&
    crypto.timingSafeEqual(storedKey, derivedKey)
  );
};

const createToken = (user) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" })
  ).toString("base64url");

  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24
    })
  ).toString("base64url");

  const signature = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${payload}`)
    .digest("base64url");

  return `${header}.${payload}.${signature}`;
};

// Register a new tenant with a required profile picture
export const register = async (req, res, next) => {
  try { console.log("Registration body:", req.body);
        console.log("Uploaded file:", req.file);
    const { name, email, phone, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password
    ) {
      await removeUploadedFile(req.file);

      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    if (name.trim().length < 2 || name.trim().length > 100) {
      await removeUploadedFile(req.file);

      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters"
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      await removeUploadedFile(req.file);

      return res.status(400).json({
        success: false,
        message: "Enter a valid email address"
      });
    }

    if (password.length < 8 || password.length > 72) {
      await removeUploadedFile(req.file);

      return res.status(400).json({
        success: false,
        message: "Password must be between 8 and 72 characters"
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Profile picture is required"
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      await removeUploadedFile(req.file);

      return res.status(409).json({
        success: false,
        message: "Email is already registered"
      });
    }

    const hashedPassword = await hashPassword(password);
    const profilePicture = `/uploads/profiles/${req.file.filename}`;

    const result = await pool.query(
      `INSERT INTO users
        (name, email, phone, password, role, profile_picture)
       VALUES ($1, $2, $3, $4, 'tenant', $5)
       RETURNING id, name, email, phone, role, profile_picture, created_at`,
      [
        name.trim(),
        normalizedEmail,
        phone.trim(),
        hashedPassword,
        profilePicture
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: result.rows[0]
    });
  } catch (error) {
    await removeUploadedFile(req.file);

    if (error.code === "23505") {
      return res.status(409).json({
        success: false,
        message: "Email is already registered"
      });
    }

    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required"
      });
    }

    const result = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email.trim().toLowerCase()]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const user = result.rows[0];

    const passwordMatches = await verifyPassword(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const token = createToken(user);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        profile_picture: user.profile_picture,
        created_at: user.created_at
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, phone, role, profile_picture, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      user: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};


export const updateProfile = async (req, res, next) => {
  try {
    const { name, phone } = req.body;

    if (
      typeof name !== "string" ||
      typeof phone !== "string" ||
      !name.trim() ||
      !phone.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Name and phone number are required"
      });
    }

    if (name.trim().length < 2 || name.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 100 characters"
      });
    }

    const result = await pool.query(
      `UPDATE users
       SET name = $1, phone = $2
       WHERE id = $3
       RETURNING id, name, email, phone, role, profile_picture, created_at`,
      [name.trim(), phone.trim(), req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: result.rows[0]
    });

  } catch (error) {
    next(error);
  }
};



export const updateProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please select a profile picture"
      });
    }

    // Get the user's existing profile picture
    const existingUser = await pool.query(
      "SELECT profile_picture FROM users WHERE id = $1",
      [req.user.id]
    );

    if (existingUser.rows.length === 0) {
      await fs.unlink(req.file.path).catch(() => {});

      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const oldPicture = existingUser.rows[0].profile_picture;

    // Save the new profile picture path
    const newPicture = `/uploads/profiles/${req.file.filename}`;

    const result = await pool.query(
      `UPDATE users
       SET profile_picture = $1
       WHERE id = $2
       RETURNING id, name, email, phone, role, profile_picture, created_at`,
      [newPicture, req.user.id]
    );

    // Remove the old uploaded picture after successful database update
    if (oldPicture && oldPicture.startsWith("/uploads/profiles/")) {
      const oldFilename = path.basename(oldPicture);
      const oldFilePath = path.join(uploadDirectory, oldFilename);

      await fs.unlink(oldFilePath).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      message: "Profile picture updated successfully",
      user: result.rows[0]
    });

  } catch (error) {
    if (req.file?.path) {
      await fs.unlink(req.file.path).catch(() => {});
    }

    next(error);
  }
};
