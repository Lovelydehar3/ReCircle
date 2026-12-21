const { rateLimit, ipKeyGenerator } = require('express-rate-limit');
const AppError = require('../utils/AppError');

function makeLimiter({ windowMs = 15 * 60 * 1000, limit = 60, keyGenerator } = {}) {
  return rateLimit({
    windowMs,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    ...(keyGenerator ? { keyGenerator } : {}),
    handler: (_req, _res, next) => {
      next(new AppError(429, 'Too many requests. Please try again later.', { code: 'RATE_LIMITED' }));
    },
  });
}

function normalizedEmail(req) {
  return req.body && typeof req.body.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';
}

// Each OTP route gets its own fresh pair of stores: 5 / 15 min per email and
// 20 / 15 min per IP. Both return the same 429 error shape as other limiters.
function createOtpRateLimiters() {
  const emailLimiter = makeLimiter({
    limit: 5,
    keyGenerator: (req) => {
      const email = normalizedEmail(req);
      return email ? `email:${email}` : `ip:${ipKeyGenerator(req.ip)}`;
    },
  });
  const ipLimiter = makeLimiter({ limit: 20 });
  return [emailLimiter, ipLimiter];
}

module.exports = {
  authLimiter: makeLimiter({ limit: 60 }),
  createLimiter: makeLimiter({ limit: 60 }),
  imageUploadLimiter: makeLimiter({ limit: 10 }),
  doneLimiter: makeLimiter({ limit: 30 }),
  teamRequestLimiter: makeLimiter({ limit: 30 }),
  createOtpRateLimiters,
  normalizedEmail,
};
