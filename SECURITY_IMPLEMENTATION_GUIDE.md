# ERP System - Security Implementation Guide

## Security Overview

This document outlines all security measures implemented in the production-ready ERP system.

**Table of Contents:**
1. [Authentication & Authorization](#authentication--authorization)
2. [Data Protection](#data-protection)
3. [API Security](#api-security)
4. [Network Security](#network-security)
5. [Database Security](#database-security)
6. [Frontend Security](#frontend-security)
7. [Deployment Security](#deployment-security)
8. [Monitoring & Incident Response](#monitoring--incident-response)
9. [Compliance Checklist](#compliance-checklist)

---

## Authentication & Authorization

### JWT Implementation

**Token Structure:**
```javascript
{
  userId: "123",
  email: "user@example.com",
  role: "admin",
  iat: 1234567890,
  exp: 1234654290
}
```

**Configuration (backend/.env):**
```env
JWT_SECRET=your_super_secure_key_min_32_chars_12345
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d
```

**Security Best Practices:**
- ✅ JWT_SECRET is >32 characters
- ✅ Signed with HS256 algorithm
- ✅ Tokens expire in 7 days
- ✅ Refresh tokens for long-term access
- ✅ Secret never exposed in frontend
- ✅ Secure token storage in httpOnly cookies
- ✅ Token validation on every protected route

### Password Hashing

```javascript
// Backend - Using bcryptjs
import bcryptjs from 'bcryptjs';

const hashedPassword = await bcryptjs.hash(password, 10);
const isValid = await bcryptjs.compare(password, hashedPassword);
```

**Security Measures:**
- ✅ Bcryptjs with salt rounds: 10
- ✅ Passwords never stored in plain text
- ✅ Password minimum length: 8 characters
- ✅ Complexity requirements enforced
- ✅ Password change logs maintained

### Role-Based Access Control (RBAC)

**User Roles:**
```javascript
roles = ['admin', 'manager', 'cashier', 'accountant', 'user'];

const rolePermissions = {
  admin: ['all'],
  manager: ['read:all', 'create:reports', 'manage:users'],
  cashier: ['create:sales', 'process:payments'],
  accountant: ['manage:accounting', 'generate:reports'],
  user: ['read:own_data']
};
```

**Implementation:**
```javascript
// Middleware - auth.js
const authenticateRole = (requiredRole) => {
  return (req, res, next) => {
    if (!req.user || req.user.role !== requiredRole) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    next();
  };
};
```

---

## Data Protection

### Input Validation

**Backend - Joi Schema Validation:**
```javascript
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required()
});

// Middleware
const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body);
  if (error) return res.status(400).json(error);
  req.body = value;
  next();
};
```

**Frontend - React Validation:**
```javascript
// Form validation before API call
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => {
  return password.length >= 8 && /[A-Z]/.test(password) && /[0-9]/.test(password);
};
```

### XSS Protection

**Backend - Input Sanitization:**
```javascript
import xss from 'xss';

const sanitizeInput = (req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    req.body = JSON.parse(xss(JSON.stringify(req.body)));
  }
  next();
};
```

**Frontend - React JSX Auto-Escaping:**
```javascript
// React automatically escapes content
const UserData = ({ userData }) => (
  <div>{userData.name}</div>  // Automatically escaped
);
```

**Content Security Policy (CSP):**
```javascript
// In helmet config (production.js)
contentSecurityPolicy: {
  directives: {
    defaultSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
    scriptSrc: ["'self'"],
    imgSrc: ["'self'", 'data:', 'https:'],
    connectSrc: ["'self'", 'https://api.example.com']
  }
}
```

### SQL Injection Prevention

**Using Prisma ORM:**
```javascript
// ✅ Safe - Parametrized queries
const user = await prisma.user.findUnique({
  where: { email: userInput }
});

// ❌ Dangerous - String concatenation
const query = `SELECT * FROM users WHERE email = '${userInput}'`;
```

---

## API Security

### CORS Configuration

**Allowed Origins:**
```javascript
cors: {
  origin: [
    'http://localhost:3000',        // Development
    'https://yourdomain.com',       // Production
    'https://www.yourdomain.com',   // WWW variant
  ],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}
```

**Restrict to specific domain only:**
```env
CORS_ORIGIN=https://yourdomain.com
```

### HTTPS Only

**Enforce in production:**
```javascript
// Express middleware
app.use((req, res, next) => {
  if (process.env.NODE_ENV === 'production' && req.header('x-forwarded-proto') !== 'https') {
    return res.redirect(301, `https://${req.header('host')}${req.url}`);
  }
  next();
});
```

### Security Headers (Helmet)

**Headers Included:**
```
X-Content-Type-Options: nosniff        // Prevent MIME sniffing
X-Frame-Options: DENY                  // Prevent clickjacking
X-XSS-Protection: 1; mode=block        // Enable XSS filter
Strict-Transport-Security: max-age=31536000  // HSTS
Content-Security-Policy: ...           // CSP
Referrer-Policy: strict-origin-when-cross-origin
Permissions-Policy: geolocation=()
```

### Rate Limiting

**General Rate Limit:**
```env
RATE_LIMIT_WINDOW_MS=900000            # 15 minutes
RATE_LIMIT_MAX_REQUESTS=100            # 100 requests per window
```

**Authentication Rate Limit (Stricter):**
```env
AUTH_RATE_LIMIT_WINDOW_MS=900000       # 15 minutes
AUTH_RATE_LIMIT_MAX_REQUESTS=5         # 5 attempts per window
```

**Implementation:**
```javascript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Too many requests'
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  skipSuccessfulRequests: true
});

app.use('/api/', limiter);
app.post('/api/auth/login', authLimiter, loginHandler);
```

### API Response Security

**Never expose sensitive data:**
```javascript
// ❌ Dangerous
res.json(user);  // Exposes password hash, JWT

// ✅ Safe
const { password, ...safeUser } = user;
res.json(safeUser);
```

---

## Network Security

### HTTPS/TLS

**Certificate Management:**
- ✅ Vercel: Auto-provisioned SSL/TLS certificates
- ✅ Railway: Free SSL/TLS with custom domain
- ✅ Auto-renewal: Certificates auto-renewed before expiry

**Force HTTPS Redirect:**
```javascript
// In production
if (process.env.NODE_ENV === 'production') {
  app.use((req, res, next) => {
    if (req.header('x-forwarded-proto') !== 'https') {
      res.redirect(301, `https://${req.header('host')}${req.url}`);
    } else {
      next();
    }
  });
}
```

### API Versioning

**Version in URL:**
```
GET /api/v1/customers
GET /api/v1/products
```

**Benefits:**
- Easy to maintain multiple API versions
- Backward compatibility
- Smooth deprecation

### Compression

**Enable Gzip Compression:**
```javascript
import compression from 'compression';

app.use(compression({
  level: 6,              // Compression level (1-9)
  threshold: 1024        // Only compress > 1KB
}));
```

---

## Database Security

### Connection String Protection

**Never commit connection strings:**
```bash
# ✅ In .env (not in git)
DATABASE_URL=postgresql://user:pass@host/db

# ❌ Never in code
const dbUrl = 'postgresql://...';
```

### SSL/TLS Database Connection

**Enable SSL for production:**
```env
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
DATABASE_SSL=true
```

**Prisma Configuration:**
```javascript
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// In schema.prisma
// SSL is automatically used if DATABASE_URL includes ?sslmode=require
```

### Least Privilege Database User

**Create limited database user:**
```sql
-- Create dedicated user for application
CREATE USER erp_app WITH PASSWORD 'strong_password';

-- Grant only necessary permissions
GRANT USAGE ON SCHEMA public TO erp_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO erp_app;

-- Remove dangerous permissions
REVOKE SUPERUSER ON erp_app;
REVOKE CREATEDB ON erp_app;
```

### Backup Encryption

**Cloud Database Backups:**
- ✅ Neon: All backups encrypted at rest
- ✅ Supabase: All backups encrypted at rest
- ✅ Automatic daily backups
- ✅ 30-day retention (Neon) / 7-day (Supabase)

---

## Frontend Security

### Secure Token Storage

```javascript
// ❌ Dangerous - Stored in localStorage, vulnerable to XSS
localStorage.setItem('token', jwt);

// ✅ Better - httpOnly cookie (server-only)
// Set by backend:
res.cookie('token', jwt, {
  httpOnly: true,
  secure: true,
  sameSite: 'strict'
});
```

### Content Security Policy

**In Vercel Headers (frontend/vercel.json):**
```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        {
          "key": "Content-Security-Policy",
          "value": "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'"
        }
      ]
    }
  ]
}
```

### Secure API Communication

```javascript
// axios configuration (frontend/src/api/apiClient.js)
const apiClient = axios.create({
  baseURL: process.env.VITE_API_URL,
  timeout: 30000,
  withCredentials: true,  // Send cookies with requests
  headers: {
    'X-Requested-With': 'XMLHttpRequest'
  }
});

// Add token to Authorization header
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Dependency Vulnerabilities

**Check for vulnerabilities:**
```bash
npm audit

npm audit fix

npm audit fix --force  # Be careful with this
```

**Keep dependencies updated:**
```bash
npm update

npm outdated  # Check for available updates

npm install <package>@latest  # Update specific package
```

---

## Deployment Security

### Environment Variable Protection

**Never commit .env:**
```bash
# .gitignore
.env
.env.local
.env.production
```

**Use secure secret management:**
- ✅ Railway: Environment Variables section
- ✅ Vercel: Environment Variables section
- ✅ GitHub: Secrets section (for CI/CD)

### Docker Security

**Run as non-root user:**
```dockerfile
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001
USER nodejs
```

**Minimize image size:**
- Use alpine images (smaller attack surface)
- Multi-stage builds
- Remove unnecessary tools

### Dependency Scanning

**GitHub Security Features:**
- Dependabot alerts for vulnerable dependencies
- Automatic security updates
- Code scanning for vulnerabilities

---

## Monitoring & Incident Response

### Error Tracking (Sentry)

**Setup (Backend):**
```bash
npm install @sentry/node

# In index.js
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0
});
```

### Activity Logging

**Log sensitive operations:**
```javascript
logger.info('User login', {
  userId: user.id,
  email: user.email,
  timestamp: new Date(),
  ipAddress: req.ip
});

logger.warn('Failed login attempt', {
  email: email,
  attempts: failedAttempts,
  ipAddress: req.ip
});
```

### Security Alerts

**Monitor for:**
- Multiple failed login attempts
- Unauthorized API access
- Database connection errors
- Unusual traffic patterns
- Rate limit violations

---

## Compliance Checklist

### OWASP Top 10 Protection

- [ ] **A01:2021 – Broken Access Control**
  - Role-based access control implemented
  - JWT validation on protected routes

- [ ] **A02:2021 – Cryptographic Failures**
  - HTTPS enforced in production
  - SSL/TLS for database connections
  - Strong password hashing (bcryptjs)

- [ ] **A03:2021 – Injection**
  - Parameterized queries (Prisma ORM)
  - Input validation (Joi)
  - XSS prevention (sanitization)

- [ ] **A04:2021 – Insecure Design**
  - Security headers implemented
  - Rate limiting enabled
  - CORS properly configured

- [ ] **A05:2021 – Security Misconfiguration**
  - Environment variables for secrets
  - Helmet security headers
  - Error messages not exposing details

- [ ] **A06:2021 – Vulnerable and Outdated Components**
  - Dependencies regularly updated
  - npm audit check in CI/CD
  - Dependabot alerts enabled

- [ ] **A07:2021 – Identification and Authentication Failures**
  - Strong password requirements
  - JWT token expiration
  - Rate limiting on auth endpoints

- [ ] **A08:2021 – Software and Data Integrity Failures**
  - Package integrity checks
  - HTTPS for all communications
  - Signed commits

- [ ] **A09:2021 – Logging and Monitoring Failures**
  - Activity logging implemented
  - Error tracking (Sentry)
  - Log monitoring in production

- [ ] **A10:2021 – Server-Side Request Forgery (SSRF)**
  - Input validation prevents SSRF
  - Whitelist allowed URLs

### GDPR Compliance (if applicable)

- [ ] User data collection consent
- [ ] Data deletion functionality
- [ ] Data export functionality
- [ ] Privacy policy
- [ ] Cookie consent
- [ ] Third-party service agreements

---

## Security Update Process

### Regular Security Updates

**Weekly:**
```bash
npm audit
npm update
```

**Monthly:**
```bash
npm outdated
npm install <package>@latest
```

**On Alert:**
```bash
# Emergency patch
npm audit fix --force
npm test
git commit -m "Security patch"
git push
```

### Incident Response Plan

1. **Detect:** Monitor logs and alerts
2. **Assess:** Determine severity and scope
3. **Contain:** Isolate affected systems if needed
4. **Communicate:** Notify users if data breach
5. **Remediate:** Apply fixes and patches
6. **Review:** Post-incident analysis

---

## Resources

- **OWASP Top 10:** https://owasp.org/www-project-top-ten/
- **NIST Cybersecurity Framework:** https://www.nist.gov/cyberframework
- **CWE/SANS Top 25:** https://cwe.mitre.org/top25/
- **Railway Security:** https://docs.railway.app/security
- **Vercel Security:** https://vercel.com/security

---

**Last Updated:** 2024
**Maintained by:** Your Security Team
