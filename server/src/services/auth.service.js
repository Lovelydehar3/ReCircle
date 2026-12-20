const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const User = require('../models/User');

const BCRYPT_ROUNDS = 10;
const JWT_ALGORITHM = 'HS256';
const MAX_PASSWORD_BYTES = 72;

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
  return jwt.sign({ sub: String(user._id) }, env.jwtSecret, {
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

async function registerUser(input, allowedEmailDomains = env.allowedEmailDomains) {
  const { name, email, password, department, year, hostel, rollNo } = input;

  if (!isEmailDomainAllowed(email, allowedEmailDomains)) {
    throw new AppError(400, 'Email domain is not allowed', {
      code: 'EMAIL_DOMAIN_NOT_ALLOWED',
      errors: [{ field: 'email', message: 'Email domain is not allowed' }],
    });
  }

  const existing = await User.exists({ email });
  if (existing) {
    throw duplicateEmailError();
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

  let user;
  try {
    user = await User.create({
      name,
      email,
      passwordHash,
      department,
      year,
      ...(hostel !== undefined ? { hostel } : {}),
      ...(rollNo !== undefined ? { rollNo } : {}),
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
  registerUser,
  loginUser,
  toPublicUser,
  isEmailDomainAllowed,
  DUMMY_PASSWORD_HASH,
};
