import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string({
      message: 'name is required and must be a string',
    })
    .trim()
    .min(2, { message: 'name must be at least 2 characters long' }),
  email: z
    .string({
      message: 'email is required and must be a string',
    })
    .trim()
    .toLowerCase()
    .email({ message: 'email must be a valid email address' }),
  password: z
    .string({
      message: 'password is required and must be a string',
    })
    .min(8, { message: 'password must be at least 8 characters long' }),
});

export const loginSchema = z.object({
  email: z
    .string({
      message: 'email is required and must be a string',
    })
    .trim()
    .toLowerCase()
    .email({ message: 'email must be a valid email address' }),
  password: z
    .string({
      message: 'password is required and must be a string',
    })
    .min(1, { message: 'password cannot be empty' }),
});

export const refreshTokenSchema = z.object({
  refreshToken: z
    .string({
      message: 'refreshToken is required and must be a string',
    })
    .trim()
    .min(1, { message: 'refreshToken cannot be empty' }),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
