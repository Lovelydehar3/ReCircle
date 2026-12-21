const path = require('node:path');
const dotenv = require('dotenv');

// Load server/.env (documented location) and server/src/.env (if used).
// Existing process environment variables always take precedence.
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });
dotenv.config({ path: path.resolve(__dirname, '../.env'), quiet: true });

const { z } = require('zod');

function parseCsv(value) {
  if (typeof value !== 'string') return [];
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  MONGO_URI: z.string().trim().min(1, 'MONGO_URI is required'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  JWT_EXPIRES_IN: z.string().trim().min(1).default('7d'),
  CLIENT_URL: z.string().default('http://localhost:5173'),
  ALLOWED_EMAIL_DOMAINS: z.string().optional().default(''),
  DNS_SERVERS: z.string().optional().default(''),
  BREVO_API_KEY: z.string().optional().default(''),
  IMGBB_API_KEY: z.string().trim().optional().default(''),
  IMGBB_EXPIRATION_SECONDS: z.coerce.number().int().min(60).max(15552000).default(2419200),
  MAIL_FROM_EMAIL: z.string().optional().default(''),
  MAIL_FROM_NAME: z.string().optional().default('ReCircle'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
    .join('; ');
  console.error(`Invalid environment configuration: ${details}`);
  process.exit(1);
}

const data = parsed.data;

const clientUrls = Array.from(
  new Set(
    parseCsv(data.CLIENT_URL).map((url) => url.replace(/\/+$/, '')),
  ),
);

if (data.NODE_ENV === 'production' && clientUrls.length === 0) {
  console.error('Invalid environment configuration: CLIENT_URL must list at least one origin in production');
  process.exit(1);
}

if (data.NODE_ENV === 'production') {
  const productionMailErrors = [];
  if (!data.BREVO_API_KEY) productionMailErrors.push('BREVO_API_KEY is required in production');
  if (!data.MAIL_FROM_EMAIL || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.MAIL_FROM_EMAIL)) {
    productionMailErrors.push('MAIL_FROM_EMAIL must be a valid email in production');
  }
  if (!data.MAIL_FROM_NAME.trim()) productionMailErrors.push('MAIL_FROM_NAME is required in production');
  if (productionMailErrors.length > 0) {
    console.error(`Invalid environment configuration: ${productionMailErrors.join('; ')}`);
    process.exit(1);
  }
}

// Optional gate: empty list means any valid email may register.
const allowedEmailDomains = Array.from(
  new Set(parseCsv(data.ALLOWED_EMAIL_DOMAINS).map((domain) => domain.toLowerCase().replace(/^@/, ''))),
);

module.exports = Object.freeze({
  nodeEnv: data.NODE_ENV,
  port: data.PORT,
  mongoUri: data.MONGO_URI,
  jwtSecret: data.JWT_SECRET,
  jwtExpiresIn: data.JWT_EXPIRES_IN,
  clientUrls: Object.freeze(clientUrls),
  allowedEmailDomains: Object.freeze(allowedEmailDomains),
  dnsServers: Object.freeze(parseCsv(data.DNS_SERVERS)),
  brevoApiKey: data.BREVO_API_KEY,
  imgbbApiKey: data.IMGBB_API_KEY,
  imgbbExpirationSeconds: data.IMGBB_EXPIRATION_SECONDS,
  mailFromEmail: data.MAIL_FROM_EMAIL,
  mailFromName: data.MAIL_FROM_NAME.trim() || 'ReCircle',
});
