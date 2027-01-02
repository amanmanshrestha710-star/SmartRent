
import fs from "fs/promises";
import path from "path";

import {
  getAllProperties,
  getPropertyById,
  addProperty,
  updateProperty,
  deleteProperty
} from "../data/propertyData.js";

import {
  propertyUploadDirectory
} from "../middleware/uploadMiddleware.js";

// Remove uploaded property image
const removeUploadedImage = async (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith("/uploads/properties/")) {
    return;
  }

  const filename = path.basename(imageUrl);
  const filePath = path.join(propertyUploadDirectory, filename);

  await fs.unlink(filePath).catch(() => {});
};

// Validate text fields
const isValidText = (value, maxLength) => {
  return (
    typeof value === "string" &&
    value.trim().length >= 1 &&
    value.trim().length <= maxLength
  );
};

// Validate property price
const isValidPrice = (value) => {
  if (value === undefined || value === null) {
    return false;
  }

  const rawValue = String(value).trim();

  if (!/^\d+(\.\d{1,2})?$/.test(rawValue)) {
    return false;
  }

  const price = Number(rawValue);

  return (
    Number.isFinite(price) &&
    price > 0 &&
    price <= 99999999.99
  );
};

// Validate bedroom count
const isValidBedrooms = (value) => {
  if (value === undefined || value === null) {
    return false;
  }

  const rawValue = String(value).trim();

  if (!/^\d+$/.test(rawValue)) {
    return false;
  }

  const bedrooms = Number(rawValue);

  return Number.isSafeInteger(bedrooms) && bedrooms >= 1;
};

// Remove newly uploaded image when validation fails
const cleanupNewImage = async (req) => {
  if (req.file) {
    await removeUploadedImage(
      `/uploads/properties/${req.file.filename}`
    );
  }
};

// Get all properties
export const getProperties = async (req, res, next) => {
  try {
    const properties = await getAllProperties();

    res.status(200).json({
      success: true,
      count: properties.length,
      data: properties
    });
  } catch (error) {
    next(error);
  }
};

// Get one property
export const getProperty = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const property = await getPropertyById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    res.status(200).json({
      success: true,
      data: property
    });
  } catch (error) {
    next(error);
  }
};

// Create a property
export const createProperty = async (req, res, next) => {
  try {
    const {
      title,
      location,
      description
    } = req.body;

    const imageUrl = req.file
      ? `/uploads/properties/${req.file.filename}`
      : null;

    const validationError =
      !isValidText(title, 150)
        ? "Title is required and must be between 1 and 150 characters"
        : !isValidText(location, 150)
        ? "Location is required and must be between 1 and 150 characters"
        : !isValidPrice(req.body.price)
        ? "Price must be greater than 0 and have no more than 2 decimal places"
        : !isValidBedrooms(req.body.bedrooms)
        ? "Bedrooms must be a positive integer"
        : description !== undefined &&
          typeof description !== "string"
        ? "Description must be a valid text value"
        : null;

    if (validationError) {
      await cleanupNewImage(req);

      return res.status(400).json({
        success: false,
        message: validationError
      });
    }

    const newProperty = await addProperty({
      title: title.trim(),
      location: location.trim(),
      price: Number(req.body.price),
      bedrooms: Number(req.body.bedrooms),
      description: description?.trim() || "",
      owner_id: req.user.id,
      image_url: imageUrl
    });

    res.status(201).json({
      success: true,
      message: "Property created successfully",
      data: newProperty
    });
  } catch (error) {
    await cleanupNewImage(req);
    next(error);
  }
};

// Update a property
export const editProperty = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      await cleanupNewImage(req);

      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const property = await getPropertyById(id);

    if (!property) {
      await cleanupNewImage(req);

      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    // Landlords can only update their own properties
    if (
      req.user.role === "landlord" &&
      Number(property.owner_id) !== Number(req.user.id)
    ) {
      await cleanupNewImage(req);

      return res.status(403).json({
        success: false,
        message: "You can only update your own properties"
      });
    }

    const allowedFields = [
      "title",
      "location",
      "price",
      "bedrooms",
      "description",
      "available"
    ];

    const keys = Object.keys(req.body);

    const invalidFields = keys.filter(
      (key) => !allowedFields.includes(key)
    );

    if (
      (keys.length === 0 && !req.file) ||
      invalidFields.length > 0
    ) {
      await cleanupNewImage(req);

      return res.status(400).json({
        success: false,
        message: "Provide valid property fields to update"
      });
    }

    const updateData = {};

    // Validate title
    if (req.body.title !== undefined) {
      if (!isValidText(req.body.title, 150)) {
        await cleanupNewImage(req);

        return res.status(400).json({
          success: false,
          message: "Title must contain between 1 and 150 characters"
        });
      }

      updateData.title = req.body.title.trim();
    }

    // Validate location
    if (req.body.location !== undefined) {
      if (!isValidText(req.body.location, 150)) {
        await cleanupNewImage(req);

        return res.status(400).json({
          success: false,
          message: "Location must contain between 1 and 150 characters"
        });
      }

      updateData.location = req.body.location.trim();
    }

    // Validate price
    if (req.body.price !== undefined) {
      if (!isValidPrice(req.body.price)) {
        await cleanupNewImage(req);

        return res.status(400).json({
          success: false,
          message: "Price must be greater than 0 and have no more than 2 decimal places"
        });
      }

      updateData.price = Number(req.body.price);
    }

    // Validate bedrooms
    if (req.body.bedrooms !== undefined) {
      if (!isValidBedrooms(req.body.bedrooms)) {
        await cleanupNewImage(req);

        return res.status(400).json({
          success: false,
          message: "Bedrooms must be a positive integer"
        });
      }

      updateData.bedrooms = Number(req.body.bedrooms);
    }

    // Validate description
    if (req.body.description !== undefined) {
      if (typeof req.body.description !== "string") {
        await cleanupNewImage(req);

        return res.status(400).json({
          success: false,
          message: "Description must be a valid text value"
        });
      }

      updateData.description = req.body.description.trim();
    }

    // Validate availability
    if (req.body.available !== undefined) {
      if (!["true", "false", true, false].includes(req.body.available)) {
        await cleanupNewImage(req);

        return res.status(400).json({
          success: false,
          message: "Available must be true or false"
        });
      }

      updateData.available =
        req.body.available === true ||
        req.body.available === "true";
    }

    // Handle new property image
    if (req.file) {
      updateData.image_url =
        `/uploads/properties/${req.file.filename}`;
    }

    const updatedProperty = await updateProperty(id, updateData);

    // Remove old image after successful update
    if (req.file && property.image_url) {
      await removeUploadedImage(property.image_url);
    }

    res.status(200).json({
      success: true,
      message: "Property updated successfully",
      data: updatedProperty
    });
  } catch (error) {
    await cleanupNewImage(req);
    next(error);
  }
};

// Delete a property
export const removeProperty = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const property = await getPropertyById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    // Landlords can only delete their own properties
    if (
      req.user.role === "landlord" &&
      Number(property.owner_id) !== Number(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only delete your own properties"
      });
    }

    const deletedProperty = await deleteProperty(id);

    if (deletedProperty?.image_url) {
      await removeUploadedImage(deletedProperty.image_url);
    }

    res.status(200).json({
      success: true,
      message: "Property deleted successfully",
      data: deletedProperty
    });
  } catch (error) {
    next(error);
  }
};
