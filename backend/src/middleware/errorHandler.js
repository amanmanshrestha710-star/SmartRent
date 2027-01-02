
const errorHandler = (err, req, res, next) => {
  console.error("Backend Error:", err.message);

  if (process.env.NODE_ENV !== "production") {
    console.error(err.stack);
  }

  if (err.name === "MulterError") {
    const statusCode =
      err.code === "LIMIT_FILE_SIZE" ? 413 : 400;

    return res.status(statusCode).json({
      success: false,
      message:
        err.code === "LIMIT_FILE_SIZE"
          ? "Image size must not exceed 5 MB"
          : err.message
    });
  }

  if (err.message?.includes("Only JPG, PNG and WEBP")) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  const statusCode = err.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error"
        : err.message
  });
};

export default errorHandler;
