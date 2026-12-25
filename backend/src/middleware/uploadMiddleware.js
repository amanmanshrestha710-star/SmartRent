
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { fileTypeFromFile } from "file-type";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const uploadDirectory = path.resolve(
  __dirname,
  "../../uploads/profiles"
);

fs.mkdirSync(uploadDirectory, { recursive: true });

const allowedTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

const storage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, uploadDirectory);
  },

  filename: (req, file, callback) => {
    callback(
      null,
      `profile-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`
    );
  }
});

const fileFilter = (req, file, callback) => {
  if (!Object.keys(allowedTypes).includes(file.mimetype)) {
    return callback(
      new Error("Only JPG, PNG and WEBP images are allowed")
    );
  }

  callback(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  }
});

export const uploadProfilePicture = upload.single("profilePicture");

export const validateProfilePicture = async (req, res, next) => {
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
        message: "Uploaded file is not a valid JPG, PNG or WEBP image"
      });
    }

    const correctExtension = allowedTypes[detectedType.mime];

    if (path.extname(req.file.filename) !== correctExtension) {
      const correctedFilename = `${path.basename(
        req.file.filename,
        path.extname(req.file.filename)
      )}${correctExtension}`;

      const correctedPath = path.join(
        uploadDirectory,
        correctedFilename
      );

      fs.renameSync(req.file.path, correctedPath);

      req.file.filename = correctedFilename;
      req.file.path = correctedPath;
    }

    next();
  } catch (error) {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    next(error);
  }
};


// ==========================================
// PROPERTY IMAGE UPLOAD
// ==========================================

export const propertyUploadDirectory = path.resolve(
  __dirname,
  "../../uploads/properties"
);

fs.mkdirSync(propertyUploadDirectory, { recursive: true });

const propertyStorage = multer.diskStorage({
  destination: (req, file, callback) => {
    callback(null, propertyUploadDirectory);
  },

  filename: (req, file, callback) => {
    callback(
      null,
      `property-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`
    );
  }
});

const propertyUpload = multer({
  storage: propertyStorage,

  fileFilter: (req, file, callback) => {
    if (!Object.keys(allowedTypes).includes(file.mimetype)) {
      return callback(
        new Error("Only JPG, PNG and WEBP images are allowed")
      );
    }

    callback(null, true);
  },

  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  }
});

export const uploadPropertyImage = propertyUpload.single("propertyImage");

export const validatePropertyImage = async (req, res, next) => {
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
        message: "Uploaded file is not a valid JPG, PNG or WEBP image"
      });
    }

    const correctExtension = allowedTypes[detectedType.mime];

    if (path.extname(req.file.filename) !== correctExtension) {
      const correctedFilename =
        `${path.basename(
          req.file.filename,
          path.extname(req.file.filename)
        )}${correctExtension}`;

      const correctedPath = path.join(
        propertyUploadDirectory,
        correctedFilename
      );

      fs.renameSync(req.file.path, correctedPath);

      req.file.filename = correctedFilename;
      req.file.path = correctedPath;
    }

    next();
  } catch (error) {
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    next(error);
  }
};
