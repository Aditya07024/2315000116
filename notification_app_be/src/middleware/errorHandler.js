const { log } = require("../utils/logger");

async function errorHandler(err, req, res, next) {
  await log("fatal", "middleware", `Unhandled error on ${req.method} ${req.path}: ${err.message}`);
  res.status(err.status || 500).json({
    error: err.message || "Internal Server Error",
  });
}

module.exports = errorHandler;
