const express = require('express');
const { createLimiter, doneLimiter } = require('../middlewares/rateLimiters');
const { createPost, updatePost, listPosts, getPostById, markPostDone, listMyPosts } = require('../controllers/post.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', requireAuth, listPosts);
router.get('/mine', requireAuth, listMyPosts);
router.post('/', requireAuth, createLimiter, createPost);
router.patch('/:id', requireAuth, updatePost);
router.post('/:id/done', requireAuth, doneLimiter, markPostDone);
router.get('/:id', requireAuth, getPostById);

module.exports = router;
