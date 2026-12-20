const asyncHandler = require('../utils/asyncHandler');
const AppError = require('../utils/AppError');
const authService = require('../services/auth.service');
const {
  registerSchema,
  loginSchema,
  emailOnlySchema,
  verifyOtpSchema,
  resetPasswordSchema,
} = require('../validators/auth.validator');

const registerGone = (_req, _res, next) => {
  next(
    new AppError(
      410,
      'Direct registration is no longer available. Request a verification code instead.',
      { code: 'REGISTER_GONE' },
    ),
  );
};

const requestRegisterOtp = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body ?? {});
  await authService.requestSignupOtp(input, req.app.locals.allowedEmailDomains);
  res.status(200).json({ message: 'Verification code sent. Check your email.' });
});

const verifyRegisterOtp = asyncHandler(async (req, res) => {
  const input = verifyOtpSchema.parse(req.body ?? {});
  const result = await authService.verifySignupOtp(input);
  res.status(201).json(result);
});

const resendRegisterOtp = asyncHandler(async (req, res) => {
  const input = emailOnlySchema.parse(req.body ?? {});
  await authService.resendSignupOtp(input);
  res.status(200).json({ message: 'A new verification code has been sent.' });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const input = emailOnlySchema.parse(req.body ?? {});
  await authService.requestPasswordReset(input);
  res.status(200).json({ message: authService.FORGOT_PASSWORD_MESSAGE });
});

const resetPassword = asyncHandler(async (req, res) => {
  const input = resetPasswordSchema.parse(req.body ?? {});
  await authService.resetPassword(input);
  res.status(200).json({ message: 'Password reset successfully. You can now log in.' });
});

const login = asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body ?? {});
  const result = await authService.loginUser(input);
  res.status(200).json(result);
});

const me = (req, res) => {
  res.status(200).json({ user: authService.toPublicUser(req.user) });
};

module.exports = {
  registerGone,
  requestRegisterOtp,
  verifyRegisterOtp,
  resendRegisterOtp,
  forgotPassword,
  resetPassword,
  login,
  me,
};
