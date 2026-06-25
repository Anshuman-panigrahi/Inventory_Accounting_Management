const rateLimit = {};

const rateLimiter = (options = {}) => {
  const windowMs = options.windowMs || 60 * 1000; // 1 minute window
  const max = options.max || 100; // max 100 requests per minute

  return (req, res, next) => {
    const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress;
    const now = Date.now();

    if (!rateLimit[ip]) {
      rateLimit[ip] = [];
    }

    // Filter out old timestamps
    rateLimit[ip] = rateLimit[ip].filter((time) => now - time < windowMs);

    if (rateLimit[ip].length >= max) {
      return res.status(429).json({
        message: "Too many requests from this IP, please try again later.",
      });
    }

    rateLimit[ip].push(now);
    next();
  };
};

module.exports = rateLimiter;
