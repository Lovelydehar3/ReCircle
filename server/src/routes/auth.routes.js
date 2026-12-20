const express = require('express');
const { authLimiter, createOtpRateLimiters } = require('../middlewares/rateLimiters');
const {
  registerGone,
  requestRegisterOtp,
  verifyRegisterOtp,
  resendRegisterOtp,
  forgotPassword,
  resetPassword,
  login,
  me,
} = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth.middleware');

const router = express.Router();

router.post('/register/request-otp', ...createOtpRateLimiters(), requestRegisterOtp);
router.post('/register/verify', ...createOtpRateLimiters(), verifyRegisterOtp);
router.post('/register/resend-otp', ...createOtpRateLimiters(), resendRegisterOtp);
router.post('/forgot-password', ...createOtpRateLimiters(), forgotPassword);
router.post('/reset-password', ...createOtpRateLimiters(), resetPassword);

// Old direct registration is intentionally closed.
router.post('/register', authLimiter, registerGone);
router.post('/login', authLimiter, login);
router.get('/me', requireAuth, me);

module.exports = router;
