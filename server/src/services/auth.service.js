const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const User = require('../models/User');
const PendingSignup = require('../models/PendingSignup');
const PasswordReset = require('../models/PasswordReset');
const mailService = require('./mail.service');
const {
  generateOtp,
  hashOtp,
  timingSafeOtpEqual,
  otpTimestamps,
  RESEND_COOLDOWN_MS,
  MAX_ATTEMPTS,
  MAX_RESENDS,
} = require('../utils/otp');

const BCRYPT_ROUNDS = 10;
const JWT_ALGORITHM = 'HS256';
const MAX_PASSWORD_BYTES = 72;

const FORGOT_PASSWORD_MESSAGE =
  'If an account with that email exists, a password reset code has been sent.';

// Cost-10 bcrypt hash of a random throwaway value, used only to equalize login timing
// when the email does not exist (prevents account enumeration via response time).
const DUMMY_PASSWORD_HASH = '$2b$10$ryzkK2BWC13aP671jJ9PL.sBehvhjNu7KfFE1v/FhK/MisMw9FNO2';

function toPublicUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    department: user.department,
    year: user.year,
    hostel: user.hostel,
    rollNo: user.rollNo,
    role: user.role,
    isBanned: user.isBanned,
    createdAt: user.createdAt,
  };
}

function signToken(user) {
  const payload = { sub: String(user._id) };
  // Bind the token to the current password so a reset immediately revokes older tokens,
  // while tokens issued right after the reset (same second) stay valid.
  if (user.passwordChangedAt) {
    payload.pca = new Date(user.passwordChangedAt).getTime();
  }
  return jwt.sign(payload, env.jwtSecret, {
    algorithm: JWT_ALGORITHM,
    expiresIn: env.jwtExpiresIn,
  });
}

function isEmailDomainAllowed(email, allowedDomains = []) {
  if (!Array.isArray(allowedDomains) || allowedDomains.length === 0) return true;
  const atIndex = typeof email === 'string' ? email.lastIndexOf('@') : -1;
  if (atIndex < 1) return false;
  const domain = email.slice(atIndex + 1).toLowerCase();
  return allowedDomains.some((allowed) => {
    if (typeof allowed !== 'string') return false;
    return allowed.trim().replace(/^@/, '').toLowerCase() === domain;
  });
}

function invalidCredentialsError() {
  return new AppError(401, 'Invalid email or password', { code: 'INVALID_CREDENTIALS' });
}

function duplicateEmailError() {
  const message = 'An account with this email already exists';
  return new AppError(409, message, {
    code: 'EMAIL_ALREADY_EXISTS',
    errors: [{ field: 'email', message }],
  });
}

function assertEmailDomainAllowed(email, allowedDomains) {
  if (!isEmailDomainAllowed(email, allowedDomains)) {
    throw new AppError(400, 'Email domain is not allowed', {
      code: 'EMAIL_DOMAIN_NOT_ALLOWED',
      errors: [{ field: 'email', message: 'Email domain is not allowed' }],
    });
  }
}

function invalidOtpError() {
  return new AppError(400, 'Invalid verification code', { code: 'INVALID_OTP' });
}

function otpExpiredError() {
  return new AppError(400, 'Verification code has expired. Request a new one.', {
    code: 'OTP_EXPIRED',
  });
}

function otpLockedError() {
  return new AppError(429, 'Too many wrong codes. Request a new code to try again.', {
    code: 'OTP_LOCKED',
  });
}

function dispatchOtpMail({ to, otp, purpose }) {
  try {
    const result = mailService.sendOtpEmail({ to, otp, purpose });
    if (result && typeof result.catch === 'function') {
      result.catch((err) => {
        console.error(`OTP email delivery failed: ${err?.name || 'Error'}`);
      });
    }
  } catch (err) {
    console.error(`OTP email delivery failed: ${err?.name || 'Error'}`);
  }
}

async function requestSignupOtp(input, allowedEmailDomains = env.allowedEmailDomains) {
  const { name, email, password, department, year, hostel, rollNo } = input;

  assertEmailDomainAllowed(email, allowedEmailDomains);

  const existing = await User.exists({ email });
  if (existing) {
    throw duplicateEmailError();
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const otp = generateOtp();
  const now = new Date();
  const { otpExpiresAt, recordExpiresAt } = otpTimestamps(now);
  const update = {
    $set: {
      otpHash: hashOtp(email, otp),
      otpExpiresAt,
      expiresAt: recordExpiresAt,
      attempts: 0,
      resends: 0,
      lastSentAt: now,
      payload: {
        name,
        passwordHash,
        department,
        year,
        ...(hostel !== undefined ? { hostel } : {}),
        ...(rollNo !== undefined ? { rollNo } : {}),
      },
    },
  };

  try {
    await PendingSignup.findOneAndUpdate({ email }, update, {
      upsert: true,
      returnDocument: 'after',
      setDefaultsOnInsert: true,
    });
  } catch (err) {
    if (err && err.code === 11000) {
      // Concurrent upsert for the same email: update the record the other request created.
      await PendingSignup.findOneAndUpdate({ email }, update, { returnDocument: 'after' });
    } else {
      throw err;
    }
  }

  dispatchOtpMail({ to: email, otp, purpose: 'signup' });
}

async function verifySignupOtp({ email, otp }) {
  const pending = await PendingSignup.findOne({ email }).lean();
  if (!pending) {
    throw invalidOtpError();
  }

  const now = new Date();
  if (!pending.otpExpiresAt || new Date(pending.otpExpiresAt).getTime() <= now.getTime()) {
    await PendingSignup.deleteOne({ _id: pending._id });
    throw otpExpiredError();
  }

  if (!timingSafeOtpEqual(pending.otpHash, email, otp)) {
    const incremented = await PendingSignup.findOneAndUpdate(
      { _id: pending._id },
      { $inc: { attempts: 1 } },
      { returnDocument: 'after' },
    );
    if (incremented && incremented.attempts >= MAX_ATTEMPTS) {
      await PendingSignup.deleteOne({
        _id: pending._id,
        attempts: { $gte: MAX_ATTEMPTS },
      });
      throw otpLockedError();
    }
    throw invalidOtpError();
  }

  // Consume atomically so parallel verifies produce exactly one user.
  const consumed = await PendingSignup.findOneAndDelete({
    _id: pending._id,
    otpHash: pending.otpHash,
    otpExpiresAt: { $gt: now },
  });
  if (!consumed) {
    throw invalidOtpError();
  }

  const payload = consumed.payload || {};
  let user;
  try {
    user = await User.create({
      name: payload.name,
      email: consumed.email,
      passwordHash: payload.passwordHash,
      department: payload.department,
      year: payload.year,
      ...(payload.hostel !== undefined ? { hostel: payload.hostel } : {}),
      ...(payload.rollNo !== undefined ? { rollNo: payload.rollNo } : {}),
      role: 'STUDENT',
      isBanned: false,
    });
  } catch (err) {
    if (err && err.code === 11000) {
      throw duplicateEmailError();
    }
    throw err;
  }

  return { token: signToken(user), user: toPublicUser(user) };
}

async function resendSignupOtp({ email }) {
  const pending = await PendingSignup.findOne({ email }).lean();
  if (!pending) {
    throw new AppError(404, 'No pending signup found for this email', {
      code: 'PENDING_SIGNUP_NOT_FOUND',
    });
  }

  const now = new Date();
  if (pending.resends >= MAX_RESENDS) {
    throw new AppError(429, 'Resend limit reached. Please start registration again.', {
      code: 'OTP_RESEND_LIMIT_REACHED',
    });
  }
  if (now.getTime() - new Date(pending.lastSentAt).getTime() < RESEND_COOLDOWN_MS) {
    throw new AppError(429, 'Please wait 60 seconds before requesting another code.', {
      code: 'OTP_RESEND_COOLDOWN',
    });
  }

  const otp = generateOtp();
  const { otpExpiresAt, recordExpiresAt } = otpTimestamps(now);
  const updated = await PendingSignup.findOneAndUpdate(
    {
      _id: pending._id,
      resends: { $lt: MAX_RESENDS },
      lastSentAt: { $lte: new Date(now.getTime() - RESEND_COOLDOWN_MS) },
    },
    {
      $set: {
        otpHash: hashOtp(email, otp),
        otpExpiresAt,
        expiresAt: recordExpiresAt,
        lastSentAt: now,
        attempts: 0,
      },
      $inc: { resends: 1 },
    },
    { returnDocument: 'after' },
  );

  if (!updated) {
    throw new AppError(429, 'Please wait 60 seconds before requesting another code.', {
      code: 'OTP_RESEND_COOLDOWN',
    });
  }

  dispatchOtpMail({ to: email, otp, purpose: 'signup' });
}

async function requestPasswordReset({ email }) {
  const user = await User.findOne({ email }).select('isBanned').lean();
  if (!user || user.isBanned) {
    await PasswordReset.deleteOne({ email });
    return;
  }

  const now = new Date();
  const existing = await PasswordReset.findOne({ email }).lean();
  if (existing) {
    if (existing.resends >= MAX_RESENDS) return;
    if (now.getTime() - new Date(existing.lastSentAt).getTime() < RESEND_COOLDOWN_MS) {
      return;
    }
  }

  const otp = generateOtp();
  const { otpExpiresAt, recordExpiresAt } = otpTimestamps(now);
  const otpHash = hashOtp(email, otp);

  if (existing) {
    const updated = await PasswordReset.findOneAndUpdate(
      {
        _id: existing._id,
        resends: { $lt: MAX_RESENDS },
        lastSentAt: { $lte: new Date(now.getTime() - RESEND_COOLDOWN_MS) },
      },
      {
        $set: {
          otpHash,
          otpExpiresAt,
          expiresAt: recordExpiresAt,
          lastSentAt: now,
          attempts: 0,
        },
        $inc: { resends: 1 },
      },
      { returnDocument: 'after' },
    );
    if (!updated) return;
  } else {
    try {
      await PasswordReset.create({
        email,
        otpHash,
        otpExpiresAt,
        expiresAt: recordExpiresAt,
        attempts: 0,
        resends: 0,
        lastSentAt: now,
      });
    } catch (err) {
      if (err && err.code === 11000) return;
      throw err;
    }
  }

  dispatchOtpMail({ to: email, otp, purpose: 'reset' });
}

async function resetPassword({ email, otp, newPassword }) {
  const reset = await PasswordReset.findOne({ email }).lean();
  if (!reset) {
    throw invalidOtpError();
  }

  const now = new Date();
  if (!reset.otpExpiresAt || new Date(reset.otpExpiresAt).getTime() <= now.getTime()) {
    await PasswordReset.deleteOne({ _id: reset._id });
    throw otpExpiredError();
  }

  if (!timingSafeOtpEqual(reset.otpHash, email, otp)) {
    const incremented = await PasswordReset.findOneAndUpdate(
      { _id: reset._id },
      { $inc: { attempts: 1 } },
      { returnDocument: 'after' },
    );
    if (incremented && incremented.attempts >= MAX_ATTEMPTS) {
      await PasswordReset.deleteOne({
        _id: reset._id,
        attempts: { $gte: MAX_ATTEMPTS },
      });
      throw otpLockedError();
    }
    throw invalidOtpError();
  }

  const consumed = await PasswordReset.findOneAndDelete({
    _id: reset._id,
    otpHash: reset.otpHash,
    otpExpiresAt: { $gt: now },
  });
  if (!consumed) {
    throw invalidOtpError();
  }

  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
  const changedAt = new Date();
  const updatedUser = await User.findOneAndUpdate(
    { email, isBanned: false },
    { $set: { passwordHash, passwordChangedAt: changedAt } },
    { returnDocument: 'after' },
  );

  if (!updatedUser) {
    const existing = await User.findOne({ email }).select('isBanned').lean();
    if (existing?.isBanned) {
      throw new AppError(403, 'This account has been banned', { code: 'ACCOUNT_BANNED' });
    }
    throw invalidOtpError();
  }
}

async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+passwordHash');

  // Unknown email and over-72-byte passwords both run a dummy bcrypt compare
  // so timing does not reveal whether the email exists. bcrypt truncates input
  // at 72 bytes, so longer passwords are rejected as invalid and can never match
  // a stored hash by sharing only its first 72 bytes.
  if (!user || Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES) {
    await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
    throw invalidCredentialsError();
  }

  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) {
    throw invalidCredentialsError();
  }

  if (user.isBanned) {
    throw new AppError(403, 'This account has been banned', { code: 'ACCOUNT_BANNED' });
  }

  return { token: signToken(user), user: toPublicUser(user) };
}

module.exports = {
  requestSignupOtp,
  verifySignupOtp,
  resendSignupOtp,
  requestPasswordReset,
  resetPassword,
  loginUser,
  toPublicUser,
  isEmailDomainAllowed,
  DUMMY_PASSWORD_HASH,
  FORGOT_PASSWORD_MESSAGE,
};
