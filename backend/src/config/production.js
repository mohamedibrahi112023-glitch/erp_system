/**
 * Production Configuration
 * Environment-aware settings for production deployment
 */

export const productionConfig = {
  // Server Configuration
  server: {
    port: process.env.PORT || 5000,
    env: process.env.NODE_ENV || 'production',
    enableLogging: true,
    enableCORS: true,
    trustProxy: true, // Trust Railway/Vercel proxy
  },

  // Database Configuration
  database: {
    url: process.env.DATABASE_URL,
    connectionPooling: {
      min: 2,
      max: 20, // Production pool size
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    },
    ssl: {
      rejectUnauthorized: process.env.NODE_ENV === 'production',
    },
  },

  // CORS Configuration
  cors: {
    origin: process.env.CORS_ORIGIN?.split(',') || [
      'http://localhost:3000', // Development
      process.env.FRONTEND_URL, // Production
    ],
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  },

  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d',
  },

  // Security Configuration
  security: {
    // Helmet settings
    helmet: {
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
        },
      },
      hsts: {
        maxAge: 31536000, // 1 year
        includeSubDomains: true,
        preload: true,
      },
    },

    // Rate limiting
    rateLimit: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100, // limit each IP to 100 requests per windowMs
      message: 'Too many requests from this IP, please try again later.',
      standardHeaders: true,
      legacyHeaders: false,
    },

    // Authentication rate limiting
    authRateLimit: {
      windowMs: 15 * 60 * 1000,
      max: 5, // 5 attempts per 15 minutes
    },

    // Input sanitization
    sanitize: true,
    validateInput: true,
  },

  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    format: 'combined', // Morgan format
    enableFile: process.env.ENABLE_FILE_LOGS === 'true',
    logDir: './logs',
  },

  // API Configuration
  api: {
    version: 'v1',
    prefix: '/api',
    enableValidation: true,
    enableErrorTracking: true,
  },

  // Compression Configuration
  compression: {
    enabled: true,
    level: 6, // Compression level (1-9)
    threshold: 1024, // Only compress if size > 1KB
  },

  // Session Configuration (if needed)
  session: {
    secret: process.env.SESSION_SECRET || process.env.JWT_SECRET,
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
};

export default productionConfig;
