const express = require('express');
const { requireAuth } = require('../middlewares/auth.middleware');
const { imageUploadLimiter } = require('../middlewares/rateLimiters');
const controller = require('../controllers/upload.controller');

const router = express.Router();

router.post('/image', requireAuth, imageUploadLimiter, controller.uploadImage);

module.exports = router;
