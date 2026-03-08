import { isProd } from "../config/env.js";

export function notFound(_req, res) {
  res.status(404).json({ success: false, message: "Route not found" });
}

export function errorHandler(error, _req, res, _next) {
  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
    ...(isProd ? {} : { stack: error.stack })
  });
}
