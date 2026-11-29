import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z
    .string()
    .default('3000')
    .transform((val) => Number(val))
    .refine((val) => Number.isInteger(val) && val >= 1 && val <= 65535, {
      message: 'PORT must be a valid integer between 1 and 65535',
    }),
  DATABASE_URL: z
    .string({
      message: 'DATABASE_URL is required in environment variables',
    })
    .trim()
    .min(1, { message: 'DATABASE_URL cannot be empty' })
    .refine(
      (val) =>
        val.startsWith('postgresql://') || val.startsWith('postgres://'),
      {
        message:
          'DATABASE_URL must be a valid PostgreSQL connection string starting with postgresql:// or postgres://',
      }
    ),
  JWT_ACCESS_SECRET: z
    .string({
      message: 'JWT_ACCESS_SECRET is required in environment variables',
    })
    .trim()
    .min(32, {
      message: 'JWT_ACCESS_SECRET must be at least 32 characters long',
    }),
  JWT_REFRESH_SECRET: z
    .string({
      message: 'JWT_REFRESH_SECRET is required in environment variables',
    })
    .trim()
    .min(32, {
      message: 'JWT_REFRESH_SECRET must be at least 32 characters long',
    }),
  JWT_ACCESS_EXPIRES_IN: z.string().trim().default('15m'),
  JWT_REFRESH_EXPIRES_IN: z.string().trim().default('7d'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('❌ Invalid environment configuration:');
  for (const issue of parsedEnv.error.issues) {
    console.error(`  - ${issue.path.join('.') || 'ENV'}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsedEnv.data;
