import 'dotenv/config';

const required = ['MONGODB_URI', 'JWT_SECRET'];
const missing = required.filter((key) => !process.env[key]);
if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const toNumber = (value, fallback) => {
  const n = Number(value);
  return Number.isFinite(n) && value !== '' && value !== undefined ? n : fallback;
};

const port = toNumber(process.env.PORT, 5000);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  serverUrl: process.env.SERVER_URL || `http://localhost:${port}`,
  mongoUri: process.env.MONGODB_URI,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieSameSite: process.env.COOKIE_SAME_SITE || 'lax',
  shipping: {
    flatRate: toNumber(process.env.SHIPPING_FLAT_RATE, 500),
    freeThreshold: toNumber(process.env.FREE_SHIPPING_THRESHOLD, 50000),
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME,
    apiKey: process.env.CLOUDINARY_API_KEY,
    apiSecret: process.env.CLOUDINARY_API_SECRET,
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: toNumber(process.env.SMTP_PORT, 587),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM || 'Oak & Form <no-reply@oakandform.com>',
    contactReceiver: process.env.CONTACT_RECEIVER_EMAIL,
  },
  sslcommerz: {
    storeId: process.env.SSLCZ_STORE_ID,
    storePassword: process.env.SSLCZ_STORE_PASSWORD,
    isLive: process.env.SSLCZ_IS_LIVE === 'true',
  },
  admin: {
    name: process.env.ADMIN_NAME || 'Store Admin',
    email: process.env.ADMIN_EMAIL,
    password: process.env.ADMIN_PASSWORD,
  },
};

if (env.nodeEnv === 'production' && env.jwtSecret.length < 32) {
  console.error('JWT_SECRET must be at least 32 characters in production.');
  process.exit(1);
}

export default env;