const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/auth.service');
const { registerSchema, loginSchema } = require('../validators/auth.validator');

const register = asyncHandler(async (req, res) => {
  const input = registerSchema.parse(req.body ?? {});
  const result = await authService.registerUser(input, req.app.locals.allowedEmailDomains);
  res.status(201).json(result);
});

const login = asyncHandler(async (req, res) => {
  const input = loginSchema.parse(req.body ?? {});
  const result = await authService.loginUser(input);
  res.status(200).json(result);
});

const me = (req, res) => {
  res.status(200).json({ user: authService.toPublicUser(req.user) });
};

module.exports = { register, login, me };
