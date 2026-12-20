const { ZodError } = require('zod');
const env = require('../config/env');
const AppError = require('../utils/AppError');

function notFoundHandler(req, _res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.path}`, { code: 'ROUTE_NOT_FOUND' }));
}

// Central error handler. Consistent shape: { message, code, errors? }.
function errorHandler(err, _req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = 500;
  let message = 'Internal server error';
  let errorCode = 'INTERNAL_ERROR';
  let errors;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    errorCode = err.code;
    errors = err.errors;
  } else if (err instanceof ZodError) {
    statusCode = 400;
    message = 'Validation failed';
    errorCode = 'VALIDATION_ERROR';
    errors = err.issues.map((issue) => ({
      field: issue.path.join('.'),
      message: issue.message,
    }));
  } else if (err && err.code === 11000) {
    statusCode = 409;
    message = 'Resource already exists';
    errorCode = 'CONFLICT';
  } else if (err && err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON body';
    errorCode = 'INVALID_JSON';
  } else if (err && err.type === 'entity.too.large') {
    statusCode = 413;
    message = 'Request body too large';
    errorCode = 'PAYLOAD_TOO_LARGE';
  }

  if (statusCode >= 500) {
    // Never log request bodies, passwords or tokens; log only the error class name.
    console.error(`Unhandled error: ${err?.name || 'Error'}`);
    message = env.nodeEnv === 'production' ? 'Internal server error' : err?.message || message;
  }

  const body = { message, code: errorCode };
  if (Array.isArray(errors) && errors.length > 0) {
    body.errors = errors;
  }

  return res.status(statusCode).json(body);
}

module.exports = { notFoundHandler, errorHandler };
