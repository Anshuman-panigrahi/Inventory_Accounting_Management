const errorHandler = (err, req, res, next) => {
  console.error("─── ERP SERVER ERROR ───");
  console.error(err.stack || err);
  console.error("────────────────────────");

  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  res.status(statusCode).json({
    message: err.message || "An unexpected error occurred",
    stack: process.env.NODE_ENV === "production" ? null : err.stack,
  });
};

module.exports = errorHandler;
