const express = require('express');
const rateLimit = require('express-rate-limit').rateLimit;
const AppError = require('../utils/AppError');
const { createPost, listPosts, getPostById, markPostDone, listMyPosts } = require('../controllers/post.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

// Same shape as the auth limiter: 60 creations per 15 minutes per IP (shared campus IPs).
const createPostLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new AppError(429, 'Too many requests. Please try again later.', { code: 'RATE_LIMITED' }));
  },
});

const router = express.Router();

router.get('/', requireAuth, listPosts);
router.get('/mine', requireAuth, listMyPosts);
router.post('/', requireAuth, createPostLimiter, createPost);
router.post('/:id/done', requireAuth, markPostDone);
router.get('/:id', requireAuth, getPostById);

module.exports = router;
