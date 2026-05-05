const { Log } = require("../../logging_middleware/log");

async function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || 500;

  await Log(
    "backend",
    "error",
    "handler",
    `[${req.method}] ${req.originalUrl} — Status: ${statusCode} — Error: ${err.message}`
  );

  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || "Internal Server Error",
      status: statusCode,
      timestamp: new Date().toISOString(),
      path: req.originalUrl
    }
  });
}

module.exports = errorHandler;
