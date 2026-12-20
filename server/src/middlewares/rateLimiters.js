const rateLimit = require('express-rate-limit').rateLimit;
const AppError = require('../utils/AppError');

function makeLimiter({ windowMs = 15 * 60 * 1000, limit = 60 } = {}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, _res, next) => {
      next(new AppError(429, 'Too many requests. Please try again later.', { code: 'RATE_LIMITED' }));
    },
  });
}

module.exports = {
  authLimiter: makeLimiter({ limit: 60 }),
  createLimiter: makeLimiter({ limit: 60 }),
  doneLimiter: makeLimiter({ limit: 30 }),
  teamRequestLimiter: makeLimiter({ limit: 30 }),
};
