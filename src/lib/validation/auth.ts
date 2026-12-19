import { z } from 'zod';

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9_]{3,30}$/, 'Use 3 to 30 letters, numbers or underscores.');

export const emailSchema = z.string().trim().toLowerCase().email('Enter a valid email address.');

// 72 is bcrypt's input limit, which Supabase uses for password hashing.
export const passwordSchema = z
  .string()
  .min(10, 'Use at least 10 characters.')
  .max(72, 'Use 72 characters or fewer.');

export const registerSchema = z.object({
  full_name: z.string().trim().min(1, 'Enter your name.').max(80, 'Use 80 characters or fewer.'),
  username: usernameSchema,
  email: emailSchema,
  phone: z
    .string()
    .trim()
    .regex(/^\+?[0-9 ]{7,20}$/, 'Enter a valid phone number, for example +263 77 123 4567.')
    .optional()
    .or(z.literal('')),
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Enter your password.'),
});

export const forgotSchema = z.object({ email: emailSchema });
export const resetSchema = z.object({ password: passwordSchema });
