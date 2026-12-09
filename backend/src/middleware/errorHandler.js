
const errorHandler = (err, req, res, next) => {
  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON in request body"
    });
  }

  if (err.code === "23505") {
    return res.status(409).json({
      success: false,
      message: "Record already exists"
    });
  }

  const statusCode = err.statusCode || err.status || 500;

  if (statusCode >= 500) {
    console.error(
      `[${req.method} ${req.originalUrl}]`,
      err.stack || err.message || err
    );
  }

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode === 500
        ? "Internal server error"
        : (err.message || "Request failed")
  });
};

export default errorHandler;
