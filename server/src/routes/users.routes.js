const express = require('express');
const { getHistory, getStats } = require('../controllers/user.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/me/history', requireAuth, getHistory);
router.get('/me/stats', requireAuth, getStats);

module.exports = router;
