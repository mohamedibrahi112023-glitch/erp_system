# ERP System - Environment Configuration Guide

## Overview

Complete guide for setting up environment variables for development, staging, and production environments.

---

## Backend Environment Variables

### Development Environment (.env)

```env
# Server Configuration
NODE_ENV=development
PORT=5000
HOST=0.0.0.0

# Database
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/erp_db
DATABASE_SSL=false

# JWT
JWT_SECRET=your_development_secret_key_change_this
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Session
SESSION_SECRET=your_session_secret_key

# CORS
CORS_ORIGIN=http://localhost:3000
FRONTEND_URL=http://localhost:3000
FRONTEND_DEVELOPMENT_URL=http://localhost:3000

# Logging
LOG_LEVEL=debug
ENABLE_FILE_LOGS=false

# Features
DEBUG=true
ENABLE_PDF_EXPORT=true
ENABLE_EXCEL_EXPORT=true
ENABLE_EMAIL_NOTIFICATIONS=false
ENABLE_SMS_NOTIFICATIONS=false

# Company
COMPANY_NAME=Test Company
COMPANY_CURRENCY=USD
COMPANY_TAX_RATE=0.15

# Timezone
TZ=UTC
```

### Production Environment (.env.production)

```env
# Server Configuration
NODE_ENV=production
PORT=5000
HOST=0.0.0.0

# Database (Neon or Supabase)
DATABASE_URL=postgresql://user:password@db.neon.tech:5432/erp_db?sslmode=require
DATABASE_SSL=true

# JWT (Generate strong secret)
JWT_SECRET=your_strong_production_secret_key_minimum_32_characters_long_please
JWT_EXPIRES_IN=7d
JWT_REFRESH_EXPIRES_IN=30d

# Session
SESSION_SECRET=your_strong_session_secret_minimum_32_characters_long

# CORS (Frontend domain)
CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com
FRONTEND_URL=https://yourdomain.com
FRONTEND_DEVELOPMENT_URL=https://yourdomain.com

# Logging
LOG_LEVEL=info
ENABLE_FILE_LOGS=true

# Features
DEBUG=false
ENABLE_PDF_EXPORT=true
ENABLE_EXCEL_EXPORT=true
ENABLE_EMAIL_NOTIFICATIONS=true
ENABLE_SMS_NOTIFICATIONS=false

# Company
COMPANY_NAME=Your Company Name
COMPANY_CURRENCY=USD
COMPANY_TAX_RATE=0.15

# Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Error Tracking (Sentry)
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id

# Timezone
TZ=UTC
```

### Environment Variables for Railway

Set these in Railway Dashboard → Variables:

```
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://...  (from Neon/Supabase)
JWT_SECRET=your-secret
CORS_ORIGIN=https://your-frontend-domain.vercel.app
FRONTEND_URL=https://your-frontend-domain.vercel.app
LOG_LEVEL=info
ENABLE_FILE_LOGS=false
DEBUG=false
```

---

## Frontend Environment Variables

### Development Environment (.env or .env.local)

```env
# API Configuration
VITE_API_URL=http://localhost:5000/api
VITE_API_TIMEOUT=30000

# Environment
VITE_ENV=development

# Feature Flags
VITE_ENABLE_ANALYTICS=false
VITE_ENABLE_DEBUG=true
VITE_ENABLE_ERROR_TRACKING=false

# Application Info
VITE_APP_NAME=ERP System
VITE_APP_VERSION=1.0.0

# Company Configuration
VITE_COMPANY_NAME=Test Company
VITE_COMPANY_CURRENCY=USD

# UI Configuration
VITE_DEFAULT_THEME=light
VITE_ENABLE_DARK_MODE=true

# Timezone
VITE_TIMEZONE=UTC
```

### Production Environment (.env.production)

```env
# API Configuration (Railway URL)
VITE_API_URL=https://your-api.railway.app/api
VITE_API_TIMEOUT=30000

# Environment
VITE_ENV=production

# Feature Flags
VITE_ENABLE_ANALYTICS=true
VITE_ENABLE_DEBUG=false
VITE_ENABLE_ERROR_TRACKING=true

# Application Info
VITE_APP_NAME=ERP System
VITE_APP_VERSION=1.0.0

# Company Configuration
VITE_COMPANY_NAME=Your Company Name
VITE_COMPANY_CURRENCY=USD

# UI Configuration
VITE_DEFAULT_THEME=light
VITE_ENABLE_DARK_MODE=true

# Timezone
VITE_TIMEZONE=UTC
```

### Environment Variables for Vercel

Set these in Vercel Dashboard → Settings → Environment Variables:

```
VITE_API_URL=https://your-api.railway.app/api (Production)
VITE_API_URL=http://localhost:5000/api (Preview/Development)
VITE_ENV=production
VITE_ENABLE_ANALYTICS=true
```

---

## Docker Environment Variables

### docker-compose.yml (.env file)

```env
# Node Environment
NODE_ENV=development

# Database Configuration
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=erp_db

# JWT
JWT_SECRET=your_development_secret

# CORS
CORS_ORIGIN=http://localhost:3000

# Frontend API
VITE_API_URL=http://localhost:5000/api

# Logging
LOG_LEVEL=debug
```

---

## Environment Variable Generation

### Generate Strong JWT Secret

**Using Node.js:**
```bash
# Install if needed: npm install -g crypto
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Using OpenSSL:**
```bash
openssl rand -hex 32
```

**Using Python:**
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

---

## Environment-Specific Configuration

### Development

**Characteristics:**
- Debug logging enabled
- Local database
- CORS allows localhost
- Email notifications disabled
- Error tracking disabled
- File logging disabled

**Use case:**
- Local development
- Testing features locally
- Debugging

### Staging

**Characteristics:**
- Info level logging
- Production-like database
- CORS allows staging domain
- Error tracking enabled
- File logging enabled
- Email notifications enabled

**Use case:**
- Testing before production
- Final verification
- Performance testing

### Production

**Characteristics:**
- Info level logging only
- Production database (Neon/Supabase)
- CORS restricted to production domain
- Error tracking enabled
- File logging enabled
- All notifications enabled
- Security headers enabled
- Rate limiting enabled

**Use case:**
- Live application
- Real users
- Production data

---

## GitHub Actions Environment Variables

### Secrets Setup

Go to GitHub → Repository → Settings → Secrets and variables → Actions

**Add these secrets:**

```
DATABASE_URL_PRODUCTION
JWT_SECRET_PRODUCTION
RAILWAY_TOKEN
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_PROJECT_ID
VITE_API_URL_PRODUCTION
```

**Example in GitHub Actions workflow:**

```yaml
env:
  DATABASE_URL: ${{ secrets.DATABASE_URL_PRODUCTION }}
  JWT_SECRET: ${{ secrets.JWT_SECRET_PRODUCTION }}
  NODE_ENV: production
```

---

## Railway Environment Setup

### Connect Database

1. Go to Railway Dashboard
2. Select Project → Add Database
3. Choose PostgreSQL
4. Copy connection string
5. Set `DATABASE_URL` variable

### Set Environment Variables

1. Project Settings → Variables
2. Add each variable:
   ```
   DATABASE_URL = postgresql://...
   JWT_SECRET = your-secret
   CORS_ORIGIN = https://frontend.com
   ```
3. Redeploy service

### View Environment Variables

```bash
railway variables
railway variables pull  # Download .env
```

---

## Vercel Environment Setup

### Set Environment Variables

1. Vercel Dashboard → Project Settings
2. Environment Variables
3. Add variable for each environment:
   - Development
   - Preview
   - Production

### Example Variables

```
Name: VITE_API_URL
Development: http://localhost:5000/api
Preview: https://api-staging.railway.app/api
Production: https://api.railway.app/api
```

### Override at Build Time

```bash
vercel env pull        # Download current env
vercel env add NAME    # Add variable
vercel env ls          # List all
```

---

## Environment Variable Validation

### Backend Validation

```javascript
// backend/src/config/production.js
const requiredEnvVars = [
  'DATABASE_URL',
  'JWT_SECRET',
  'NODE_ENV'
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(`Missing environment variable: ${envVar}`);
  }
}
```

### Frontend Validation

```javascript
// frontend/src/main.jsx
const requiredEnv = ['VITE_API_URL'];

for (const env of requiredEnv) {
  if (!import.meta.env[env]) {
    console.error(`Missing environment variable: ${env}`);
  }
}
```

---

## Secrets Rotation

### Rotate JWT Secret

1. Generate new secret: `openssl rand -hex 32`
2. Update in Railway/Vercel environment
3. Redeploy application
4. Old tokens will be invalid (users need to log in again)
5. Remove old secret after 7 days

### Rotate Database Password

1. Change password in Neon/Supabase
2. Update `DATABASE_URL` in environment
3. Redeploy
4. Verify connection works

---

## Common Issues

### Missing Environment Variable

**Error:** `Cannot find module 'dotenv' or process.env.DATABASE_URL is undefined`

**Solution:**
1. Check `.env` file exists
2. Verify variable name matches
3. Restart application

### Wrong API URL in Frontend

**Error:** `Cannot POST http://localhost:5000/api/auth/login (404)`

**Solution:**
1. Check `VITE_API_URL` is set correctly
2. Update in Vercel environment
3. Redeploy frontend

### Database Connection Timeout

**Error:** `connect ECONNREFUSED 127.0.0.1:5432`

**Solution:**
1. Verify DATABASE_URL is correct
2. Check database is running
3. Verify SSL mode for production

---

## Security Best Practices

✅ **DO:**
- Use strong, random secrets
- Rotate secrets regularly
- Store secrets in environment variables
- Use different secrets per environment
- Use SSL for database connections
- Enable HTTPS in production

❌ **DON'T:**
- Commit `.env` files to git
- Share secrets in messages
- Use same secret across environments
- Hardcode secrets in code
- Log sensitive values
- Commit `package-lock.json` with secrets

---

**Last Updated:** 2024
