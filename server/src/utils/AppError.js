class AppError extends Error {
  constructor(statusCode, message, { code = 'REQUEST_FAILED', errors } = {}) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    if (errors) this.errors = errors;
  }
}

module.exports = AppError;
