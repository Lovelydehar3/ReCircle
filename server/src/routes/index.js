const express = require('express');
const authRoutes = require('./auth.routes');
const healthRoutes = require('./health.routes');
const postsRoutes = require('./posts.routes');
const usersRoutes = require('./users.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/posts', postsRoutes);
router.use('/users', usersRoutes);

module.exports = router;
