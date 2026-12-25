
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

const removeUploadedImage = async (imageUrl) => {
  if (!imageUrl || !imageUrl.startsWith("/uploads/properties/")) {
    return;
  }

  const filename = path.basename(imageUrl);
  const filePath = path.join(propertyUploadDirectory, filename);

  await fs.unlink(filePath).catch(() => {});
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

    const price = Number(req.body.price);
    const bedrooms = Number(req.body.bedrooms);

    if (
      typeof title !== "string" ||
      !title.trim() ||
      typeof location !== "string" ||
      !location.trim() ||
      req.body.price === undefined ||
      req.body.bedrooms === undefined ||
      req.body.price === "" ||
      req.body.bedrooms === ""
    ) {
      if (req.file) await removeUploadedImage(
        `/uploads/properties/${req.file.filename}`
      );

      return res.status(400).json({
        success: false,
        message: "Title, location, price and bedrooms are required"
      });
    }

    if (
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(bedrooms) ||
      bedrooms < 1
    ) {
      if (req.file) await removeUploadedImage(
        `/uploads/properties/${req.file.filename}`
      );

      return res.status(400).json({
        success: false,
        message: "Enter a positive price and valid bedroom number"
      });
    }

    const imageUrl = req.file
      ? `/uploads/properties/${req.file.filename}`
      : null;

    const newProperty = await addProperty({
      title: title.trim(),
      location: location.trim(),
      price,
      bedrooms,
      description:
        typeof description === "string" ? description.trim() : "",
      owner_id: req.user.id,
      image_url: imageUrl
    });

    res.status(201).json({
      success: true,
      message: "Property created successfully",
      data: newProperty
    });
  } catch (error) {
    if (req.file) {
      await removeUploadedImage(
        `/uploads/properties/${req.file.filename}`
      );
    }

    next(error);
  }
};

// Update a property
export const editProperty = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      if (req.file) {
        await removeUploadedImage(
          `/uploads/properties/${req.file.filename}`
        );
      }

      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
      });
    }

    const property = await getPropertyById(id);

    if (!property) {
      if (req.file) {
        await removeUploadedImage(
          `/uploads/properties/${req.file.filename}`
        );
      }

      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    if (
      req.user.role === "landlord" &&
      Number(property.owner_id) !== Number(req.user.id)
    ) {
      if (req.file) {
        await removeUploadedImage(
          `/uploads/properties/${req.file.filename}`
        );
      }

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
      if (req.file) {
        await removeUploadedImage(
          `/uploads/properties/${req.file.filename}`
        );
      }

      return res.status(400).json({
        success: false,
        message: "Provide valid property fields to update"
      });
    }

    if (
      req.body.title !== undefined &&
      (typeof req.body.title !== "string" ||
        !req.body.title.trim())
    ) {
      if (req.file) {
        await removeUploadedImage(
          `/uploads/properties/${req.file.filename}`
        );
      }

      return res.status(400).json({
        success: false,
        message: "Title must be a non-empty string"
      });
    }

    if (
      req.body.location !== undefined &&
      (typeof req.body.location !== "string" ||
        !req.body.location.trim())
    ) {
      if (req.file) {
        await removeUploadedImage(
          `/uploads/properties/${req.file.filename}`
        );
      }

      return res.status(400).json({
        success: false,
        message: "Location must be a non-empty string"
      });
    }

    const updateData = { ...req.body };

    if (updateData.title !== undefined) {
      updateData.title = updateData.title.trim();
    }

    if (updateData.location !== undefined) {
      updateData.location = updateData.location.trim();
    }

    if (updateData.price !== undefined) {
      updateData.price = Number(updateData.price);

      if (!Number.isFinite(updateData.price) || updateData.price <= 0) {
        if (req.file) {
          await removeUploadedImage(
            `/uploads/properties/${req.file.filename}`
          );
        }

        return res.status(400).json({
          success: false,
          message: "Price must be a positive number"
        });
      }
    }

    if (updateData.bedrooms !== undefined) {
      updateData.bedrooms = Number(updateData.bedrooms);

      if (
        !Number.isInteger(updateData.bedrooms) ||
        updateData.bedrooms < 1
      ) {
        if (req.file) {
          await removeUploadedImage(
            `/uploads/properties/${req.file.filename}`
          );
        }

        return res.status(400).json({
          success: false,
          message: "Bedrooms must be a positive integer"
        });
      }
    }

    if (
      updateData.available !== undefined &&
      !["true", "false", true, false].includes(updateData.available)
    ) {
      if (req.file) {
        await removeUploadedImage(
          `/uploads/properties/${req.file.filename}`
        );
      }

      return res.status(400).json({
        success: false,
        message: "Available must be true or false"
      });
    }

    if (updateData.available !== undefined) {
      updateData.available = updateData.available === true ||
        updateData.available === "true";
    }

    if (req.file) {
      updateData.image_url =
        `/uploads/properties/${req.file.filename}`;
    }

    const updatedProperty = await updateProperty(id, updateData);

    if (req.file && property.image_url) {
      await removeUploadedImage(property.image_url);
    }

    res.status(200).json({
      success: true,
      message: "Property updated successfully",
      data: updatedProperty
    });
  } catch (error) {
    if (req.file) {
      await removeUploadedImage(
        `/uploads/properties/${req.file.filename}`
      );
    }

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
