const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const User = require('../models/User');

function getBearerToken(header) {
  if (typeof header !== 'string') return null;
  const [scheme, token, ...rest] = header.trim().split(/\s+/);
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token || rest.length > 0) return null;
  return token;
}

const requireAuth = asyncHandler(async (req, _res, next) => {
  const token = getBearerToken(req.headers.authorization);
  if (!token) {
    throw new AppError(401, 'Authentication required', { code: 'AUTH_REQUIRED' });
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch (err) {
    if (err && err.name === 'TokenExpiredError') {
      throw new AppError(401, 'Your session has expired. Please log in again.', {
        code: 'TOKEN_EXPIRED',
      });
    }
    throw new AppError(401, 'Invalid authentication token', { code: 'INVALID_TOKEN' });
  }

  const userId = payload && typeof payload === 'object' ? payload.sub : null;
  if (typeof userId !== 'string' || !mongoose.isValidObjectId(userId)) {
    throw new AppError(401, 'Invalid authentication token', { code: 'INVALID_TOKEN' });
  }

  const user = await User.findById(userId);
  if (!user) {
    throw new AppError(401, 'Invalid authentication token', { code: 'INVALID_TOKEN' });
  }

  if (user.passwordChangedAt) {
    const changedAt = new Date(user.passwordChangedAt).getTime();
    const tokenPasswordChangedAt =
      typeof payload.pca === 'number' && Number.isFinite(payload.pca) ? payload.pca : null;
    if (tokenPasswordChangedAt !== changedAt) {
      throw new AppError(401, 'Session is no longer valid. Please log in again.', {
        code: 'INVALID_TOKEN',
      });
    }
  }

  if (user.isBanned) {
    throw new AppError(403, 'This account has been banned', { code: 'ACCOUNT_BANNED' });
  }

  req.user = user;
  next();
});

module.exports = { requireAuth };
