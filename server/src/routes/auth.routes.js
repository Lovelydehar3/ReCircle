const express = require('express');
const rateLimit = require('express-rate-limit').rateLimit;
const AppError = require('../utils/AppError');
const { register, login, me } = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new AppError(429, 'Too many requests. Please try again later.', { code: 'RATE_LIMITED' }));
  },
});

const router = express.Router();

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.get('/me', requireAuth, me);

module.exports = router;
