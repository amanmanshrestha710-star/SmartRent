
import {
  getAllProperties,
  getPropertyById,
  addProperty,
  updateProperty,
  deleteProperty
} from "../data/propertyData.js";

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
      price,
      bedrooms,
      description
    } = req.body;

    if (
      !title ||
      !location ||
      price === undefined ||
      bedrooms === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Title, location, price and bedrooms are required"
      });
    }

    if (
      typeof price !== "number" ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isInteger(bedrooms) ||
      bedrooms < 1
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a positive price and a valid bedroom number"
      });
    }

    const newProperty = await addProperty({
      title,
      location,
      price,
      bedrooms,
      description: description || ""
    });

    res.status(201).json({
      success: true,
      message: "Property created successfully",
      data: newProperty
    });
  } catch (error) {
    next(error);
  }
};

// Update a property
export const editProperty = async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID"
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

    if (keys.length === 0 || invalidFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Provide valid property fields to update"
      });
    }

    if (
      req.body.price !== undefined &&
      (typeof req.body.price !== "number" ||
        !Number.isFinite(req.body.price) ||
        req.body.price <= 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Price must be a positive number"
      });
    }

    if (
      req.body.bedrooms !== undefined &&
      (!Number.isInteger(req.body.bedrooms) ||
        req.body.bedrooms < 1)
    ) {
      return res.status(400).json({
        success: false,
        message: "Bedrooms must be a positive integer"
      });
    }

    if (
      req.body.available !== undefined &&
      typeof req.body.available !== "boolean"
    ) {
      return res.status(400).json({
        success: false,
        message: "Available must be true or false"
      });
    }

    const updatedProperty = await updateProperty(id, req.body);

    if (!updatedProperty) {
      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Property updated successfully",
      data: updatedProperty
    });
  } catch (error) {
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

    const deletedProperty = await deleteProperty(id);

    if (!deletedProperty) {
      return res.status(404).json({
        success: false,
        message: "Property not found"
      });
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
