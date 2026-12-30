import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  MONGODB_URI: z
    .string()
    .trim()
    .refine(
      (uri) => uri.startsWith('mongodb://') || uri.startsWith('mongodb+srv://'),
      'MONGODB_URI must start with mongodb:// or mongodb+srv://'
    ),
  CORS_ORIGINS: z
    .string()
    .trim()
    .default('http://localhost:5173,http://127.0.0.1:5173')
    .transform((raw) =>
      raw
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
    )
    .refine(
      (origins) => origins.every((o) => o !== '*' && /^https?:\/\/[^/\s]+$/i.test(o)),
      'CORS_ORIGINS must be comma-separated explicit http(s) origins without wildcards'
    ),
  REQUEST_BODY_LIMIT: z
    .string()
    .trim()
    .regex(/^\d+(?:b|kb|mb)$/i, 'REQUEST_BODY_LIMIT must look like 100kb or 1mb')
    .default('100kb'),
  RATE_LIMIT_MAX: z.coerce.number().int().min(10).max(10000).default(240),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).max(3600000).default(60000),
});

export type ServerEnv = z.infer<typeof envSchema>;

export function parseServerEnv(rawEnv: Record<string, string | undefined>): ServerEnv {
  const result = envSchema.safeParse(rawEnv);
  if (!result.success) {
    const issues = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid server environment configuration: ${issues}`);
  }
  return result.data;
}
