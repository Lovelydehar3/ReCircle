import { z } from 'zod';
import { DEPARTMENTS } from './constants';

const emailField = z
  .string({ error: 'Enter your email address' })
  .trim()
  .min(1, 'Enter your email address')
  .max(254, 'Email is too long')
  .email('Enter a valid email address');

export const loginSchema = z.object({
  email: emailField,
  password: z.string({ error: 'Enter your password' }).min(1, 'Enter your password'),
});

export const registerSchema = z.object({
  name: z
    .string({ error: 'Enter your name' })
    .trim()
    .min(2, 'Name must be 2–60 characters')
    .max(60, 'Name must be 2–60 characters'),
  email: emailField,
  password: z
    .string({ error: 'Enter a password' })
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters')
    .refine(
      (value) => new TextEncoder().encode(value).length <= 72,
      'Password is too long (max 72 bytes)',
    ),
  department: z
    .string({ error: 'Select your department' })
    .refine((value) => DEPARTMENTS.includes(value), 'Select your department'),
  year: z.enum(['1', '2', '3', '4'], { error: 'Select your year' }),
});
