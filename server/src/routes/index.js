const express = require('express');
const authRoutes = require('./auth.routes');
const healthRoutes = require('./health.routes');
const postsRoutes = require('./posts.routes');
const usersRoutes = require('./users.routes');
const simpleFeaturesRoutes = require('./simpleFeatures.routes');
const uploadsRoutes = require('./uploads.routes');

const router = express.Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/posts', postsRoutes);
router.use('/uploads', uploadsRoutes);
router.use('/users', usersRoutes);
router.use('/', simpleFeaturesRoutes);

module.exports = router;
