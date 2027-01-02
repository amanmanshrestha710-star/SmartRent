
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { fileTypeFromFile } from "file-type";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Allowed image formats
const allowedTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

// Upload directories
export const uploadDirectory = path.resolve(
  __dirname,
  "../../uploads/profiles"
);

export const propertyUploadDirectory = path.resolve(
  __dirname,
  "../../uploads/properties"
);

// Create upload directories if they do not exist
fs.mkdirSync(uploadDirectory, { recursive: true });
fs.mkdirSync(propertyUploadDirectory, { recursive: true });

// Validate the uploaded file's MIME type
const fileFilter = (req, file, callback) => {
  if (!Object.prototype.hasOwnProperty.call(allowedTypes, file.mimetype)) {
    return callback(
      new Error("Only JPG, PNG and WEBP images are allowed")
    );
  }

  callback(null, true);
};

// Reusable image upload middleware
const createImageUpload = (directory, prefix, fieldName) => {
  const storage = multer.diskStorage({
    destination: (req, file, callback) => {
      callback(null, directory);
    },

    filename: (req, file, callback) => {
      callback(
        null,
        `${prefix}-${crypto.randomUUID()}${path.extname(
          file.originalname
        ).toLowerCase()}`
      );
    }
  });

  const upload = multer({
    storage,
    fileFilter,
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: 1
    }
  });

  return upload.single(fieldName);
};

// Verify actual file content and correct its extension
const createImageValidator = (directory) => {
  return async (req, res, next) => {
    if (!req.file) {
      return next();
    }

    try {
      const detectedType = await fileTypeFromFile(req.file.path);

      if (
        !detectedType ||
        !Object.prototype.hasOwnProperty.call(
          allowedTypes,
          detectedType.mime
        )
      ) {
        fs.unlinkSync(req.file.path);

        return res.status(400).json({
          success: false,
          message:
            "Uploaded file is not a valid JPG, PNG or WEBP image"
        });
      }

      const correctExtension = allowedTypes[detectedType.mime];
      const currentExtension = path.extname(req.file.filename);

      // Correct the extension if it does not match the actual image
      if (currentExtension !== correctExtension) {
        const correctedFilename =
          `${path.basename(
            req.file.filename,
            currentExtension
          )}${correctExtension}`;

        const correctedPath = path.join(
          directory,
          correctedFilename
        );

        fs.renameSync(req.file.path, correctedPath);

        req.file.filename = correctedFilename;
        req.file.path = correctedPath;
      }

      next();
    } catch (error) {
      if (req.file?.path && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }

      next(error);
    }
  };
};

// Profile picture upload
export const uploadProfilePicture = createImageUpload(
  uploadDirectory,
  "profile",
  "profilePicture"
);

export const validateProfilePicture =
  createImageValidator(uploadDirectory);

// Property image upload
export const uploadPropertyImage = createImageUpload(
  propertyUploadDirectory,
  "property",
  "propertyImage"
);

export const validatePropertyImage =
  createImageValidator(propertyUploadDirectory);
