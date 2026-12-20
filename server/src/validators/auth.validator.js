const { z } = require('zod');

const emailField = z
  .string({ error: 'Email is required' })
  .trim()
  .min(1, 'Email is required')
  .max(254, 'Email is too long')
  .toLowerCase()
  .email('Enter a valid email address');

const passwordField = z
  .string({ error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters')
  .refine(
    (value) => Buffer.byteLength(value, 'utf8') <= 72,
    'Password is too long (max 72 bytes)',
  );

const otpField = z
  .union([z.string(), z.number()], { error: 'Enter the 6-digit verification code' })
  .transform((value) => String(value).trim())
  .refine((value) => /^\d{6}$/.test(value), 'Enter the 6-digit verification code');

const registerSchema = z.object({
  name: z
    .string({ error: 'Name is required' })
    .trim()
    .min(2, 'Name must be 2–60 characters')
    .max(60, 'Name must be 2–60 characters'),
  email: emailField,
  password: passwordField,
  department: z
    .string({ error: 'Department is required' })
    .trim()
    .min(2, 'Department must be 2–60 characters')
    .max(60, 'Department must be 2–60 characters'),
  year: z.coerce
    .number({ error: 'Year must be a number' })
    .int('Year must be a whole number')
    .min(1, 'Year must be between 1 and 4')
    .max(4, 'Year must be between 1 and 4'),
  hostel: z.string().trim().max(40, 'Hostel must be at most 40 characters').optional(),
  rollNo: z.string().trim().max(20, 'Roll no must be at most 20 characters').optional(),
});

const loginSchema = z.object({
  email: emailField,
  password: z.string({ error: 'Password is required' }).min(1, 'Password is required'),
});

const emailOnlySchema = z.object({
  email: emailField,
});

const verifyOtpSchema = z.object({
  email: emailField,
  otp: otpField,
});

const resetPasswordSchema = z
  .object({
    email: emailField,
    otp: otpField,
    newPassword: passwordField.optional(),
    password: passwordField.optional(),
  })
  .refine((data) => Boolean(data.newPassword || data.password), {
    path: ['newPassword'],
    message: 'New password is required',
  })
  .transform((data) => ({
    email: data.email,
    otp: data.otp,
    newPassword: data.newPassword || data.password,
  }));

module.exports = {
  emailField,
  passwordField,
  otpField,
  registerSchema,
  loginSchema,
  emailOnlySchema,
  verifyOtpSchema,
  resetPasswordSchema,
};
