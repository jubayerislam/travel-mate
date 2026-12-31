import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
dotenv.config({ path: path.join(ROOT, '.env'), quiet: true });

const optional = z.string().optional().default('');
const parsed = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().default(5001),
    MONGODB_URI: z.string().min(1),
    CLIENT_URL: z.url().default('http://localhost:3000'),
    JWT_SECRET: z.string().min(32, 'must be at least 32 characters'),
    JWT_EXPIRES_IN: z.string().default('7d'),
    TRUST_PROXY: z.coerce.number().default(1),
    SEED_OWNER_EMAIL: optional,
    SEED_OWNER_PASSWORD: optional,
    CLOUDINARY_CLOUD_NAME: optional,
    CLOUDINARY_API_KEY: optional,
    CLOUDINARY_API_SECRET: optional,
    SMTP_HOST: optional,
    SMTP_PORT: z.coerce.number().default(587),
    SMTP_USER: optional,
    SMTP_PASS: optional,
    MAIL_FROM: z.string().default('TravelMate <no-reply@example.com>'),
    SSLCOMMERZ_STORE_ID: optional,
    SSLCOMMERZ_STORE_PASSWORD: optional,
    SSLCOMMERZ_LIVE: z.string().default('false').transform((v) => v === 'true'),
    PUBLIC_API_URL: z.url().default('http://localhost:3000/api'),
  })
  .safeParse(process.env);

if (!parsed.success) {
  const lines = parsed.error.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`);
  throw new Error(`Invalid environment configuration:\n${lines.join('\n')}`);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';
