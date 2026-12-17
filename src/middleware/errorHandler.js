// 404 handler for unknown routes — styled page for browsers, JSON for APIs
function notFound(req, res) {
  const accept = req.get("Accept") || "";
  if (accept.includes("text/html") && !accept.includes("application/json")) {
    return res.status(404).render("404", { message: "Route not found" });
  }
  res.status(404).json({ success: false, message: "Route not found" });
}

// Central error handler (Express 5 forwards async errors here automatically)
function errorHandler(err, req, res, next) {
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ success: false, message: "Invalid JSON in request body" });
  }
  if (err.name === "ValidationError") {
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err.name === "CastError") {
    return res
      .status(400)
      .json({ success: false, message: `Invalid ${err.path}: ${err.value}` });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Internal server error" });
}

module.exports = { notFound, errorHandler };
