const crypto = require('node:crypto');
const env = require('../config/env');

const OTP_TTL_MS = 10 * 60 * 1000;
const RECORD_TTL_MS = 15 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const MAX_ATTEMPTS = 5;
const MAX_RESENDS = 5;

function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function hashOtp(email, otp) {
  return crypto
    .createHmac('sha256', env.jwtSecret)
    .update(`${String(email).toLowerCase().trim()}:${String(otp).trim()}`)
    .digest('hex');
}

function timingSafeOtpEqual(storedHash, email, otp) {
  if (typeof storedHash !== 'string' || !/^\d{6}$/.test(String(otp))) return false;
  const candidate = hashOtp(email, otp);
  const storedBuffer = Buffer.from(storedHash, 'hex');
  const candidateBuffer = Buffer.from(candidate, 'hex');
  return storedBuffer.length === candidateBuffer.length
    && crypto.timingSafeEqual(storedBuffer, candidateBuffer);
}

function otpTimestamps(now = new Date()) {
  return {
    otpExpiresAt: new Date(now.getTime() + OTP_TTL_MS),
    recordExpiresAt: new Date(now.getTime() + RECORD_TTL_MS),
  };
}

module.exports = {
  generateOtp,
  hashOtp,
  timingSafeOtpEqual,
  otpTimestamps,
  OTP_TTL_MS,
  RECORD_TTL_MS,
  RESEND_COOLDOWN_MS,
  MAX_ATTEMPTS,
  MAX_RESENDS,
};
