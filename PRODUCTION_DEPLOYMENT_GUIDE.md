# ERP System - Production Deployment Guide

## Overview

This guide covers complete production deployment of the ERP system to Railway (backend) and Vercel (frontend) with Neon or Supabase PostgreSQL.

**Table of Contents:**
1. [Prerequisites](#prerequisites)
2. [GitHub Setup](#github-setup)
3. [Database Setup (Neon/Supabase)](#database-setup)
4. [Backend Deployment (Railway)](#backend-deployment-railway)
5. [Frontend Deployment (Vercel)](#frontend-deployment-vercel)
6. [Domain & SSL Configuration](#domain--ssl-configuration)
7. [Monitoring & Maintenance](#monitoring--maintenance)
8. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required Tools & Accounts
- GitHub account with repository access
- Railway account (railway.app)
- Vercel account (vercel.com)
- PostgreSQL cloud database (Neon or Supabase)
- Domain name (optional but recommended)
- SSL certificate (automatic with Vercel/Railway)

### Local Environment
```bash
# Install Node.js 18+
node --version  # v18.x.x or higher

# Install CLI tools
npm install -g railway
npm install -g vercel
```

---

## GitHub Setup

### 1. Create Repository

```bash
# Initialize git
git init
git add .
git commit -m "Initial commit: Complete ERP system"

# Create repository on GitHub
# Then add remote
git remote add origin https://github.com/YOUR_USERNAME/erp-system.git
git branch -M main
git push -u origin main
```

### 2. Set Up Secrets

Go to **GitHub Repository → Settings → Secrets and variables → Actions**

Add the following secrets:

**For Railway:**
```
RAILWAY_TOKEN = <your-railway-token>
```

**For Vercel:**
```
VERCEL_TOKEN = <your-vercel-token>
VERCEL_ORG_ID = <your-vercel-org-id>
VERCEL_PROJECT_ID = <your-vercel-project-id>
```

**For Production:**
```
DATABASE_URL = postgresql://user:pass@host.neon.tech/db
JWT_SECRET = <generate-strong-secret>
VITE_API_URL_PRODUCTION = https://your-api.railway.app/api
```

---

## Database Setup

### Option A: Neon (Recommended)

1. Go to https://neon.tech
2. Sign up and create project
3. Click "Create database" → Configure
4. Copy connection string:
   ```
   postgresql://user:password@host.neon.tech/database
   ```
5. Keep `.neon.tech` endpoint for production
6. Never expose connection string in frontend

### Option B: Supabase

1. Go to https://supabase.com
2. Create new project
3. Wait for project to be ready
4. Copy "Session" connection string from Settings
5. Format: `postgresql://postgres:password@host.supabase.co:5432/postgres`

### Database Configuration

**Save in Railway environment:**

```env
DATABASE_URL=postgresql://postgres:your_password@db.neon.tech:5432/erp_db
DATABASE_SSL=true
```

**Create Prisma migration:**

```bash
# Connect to Neon/Supabase
cd backend
export DATABASE_URL=postgresql://...

# Create migration
npx prisma migrate deploy

# Seed initial data
npm run prisma:seed
```

---

## Backend Deployment (Railway)

### Step 1: Create Railway Project

1. Go to https://railway.app
2. Click "New Project"
3. Select "Deploy from GitHub"
4. Select your repository
5. Select `backend` directory as root
6. Wait for initial deployment

### Step 2: Configure Environment Variables

In Railway project dashboard → Variables:

```
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://user:pass@host.neon.tech/db
JWT_SECRET=your-super-secure-key-min-32-characters-long
CORS_ORIGIN=https://your-frontend-domain.vercel.app
FRONTEND_URL=https://your-frontend-domain.vercel.app
LOG_LEVEL=info
ENABLE_FILE_LOGS=false
```

### Step 3: Configure Build & Start Commands

In Railway → Settings → Build:

```
Build Command: npm ci && npm run prisma:generate
Start Command: npm start
```

### Step 4: Deploy Backend

```bash
# Using Railway CLI
railway login
cd backend
railway up

# Or push to main branch (auto-deploys)
git push origin main
```

### Step 5: Verify Deployment

```bash
# Get Railway URL
railway status

# Test health endpoint
curl https://your-railway-api.railway.app/health

# Check logs
railway logs
```

### Step 6: Run Database Migrations

```bash
# Connect to production database
railway run npm run prisma:migrate
railway run npm run prisma:seed
```

**Railway URL format:**
```
https://your-project-name-production.railway.app/api
```

---

## Frontend Deployment (Vercel)

### Step 1: Create Vercel Project

1. Go to https://vercel.com
2. Click "New Project"
3. Import GitHub repository
4. Select `frontend` directory as root
5. Click "Deploy"

### Step 2: Configure Build Settings

In Vercel → Project Settings → Build & Development Settings:

```
Build Command: npm run build
Output Directory: dist
Install Command: npm install
Development Command: npm run dev
```

### Step 3: Set Environment Variables

In Vercel → Settings → Environment Variables:

```
VITE_API_URL=https://your-api.railway.app/api
VITE_ENV=production
```

### Step 4: Configure Production Environment

Add separate variables for production:

```
VITE_API_URL (Production) = https://your-railway-api.railway.app/api
```

### Step 5: Deploy Frontend

```bash
# Using Vercel CLI
vercel login
cd frontend
vercel --prod

# Or push to main branch (auto-deploys)
git push origin main
```

### Step 6: Verify Deployment

Check Vercel dashboard for:
- ✅ Build successful
- ✅ Deployment complete
- ✅ Live URL active

**Vercel URL format:**
```
https://your-project-name.vercel.app
```

---

## Domain & SSL Configuration

### Connect Custom Domain (Vercel)

1. Go to Vercel Project → Settings → Domains
2. Enter your domain name
3. Add DNS records to your registrar:
   ```
   Name: @
   Type: CNAME
   Value: cname.vercel-dns.com
   ```
4. Wait for DNS propagation (15-30 minutes)
5. SSL certificate auto-installed

### Update Backend CORS

In Railway → Environment Variables:

```
CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com
FRONTEND_URL=https://yourdomain.com
```

### Update Frontend API

In Vercel → Environment Variables:

```
VITE_API_URL=https://your-api.railway.app/api
```

---

## Security Checklist

**Before Production Launch:**

- [ ] JWT_SECRET is strong (>32 characters, random)
- [ ] DATABASE_URL uses SSL connection
- [ ] CORS restricted to frontend domain
- [ ] Environment variables not in code
- [ ] API validation enabled
- [ ] Helmet security headers enabled
- [ ] Rate limiting configured
- [ ] Logging enabled for monitoring
- [ ] Database backups scheduled
- [ ] Error tracking configured (Sentry)
- [ ] HTTPS enforced on all endpoints
- [ ] HSTS headers enabled
- [ ] CSP policy configured
- [ ] X-Frame-Options set to DENY
- [ ] X-Content-Type-Options set to nosniff

---

## Monitoring & Maintenance

### View Logs

**Railway Backend Logs:**
```bash
railway logs --service backend
```

**Vercel Frontend Logs:**
Visit Vercel Dashboard → Logs

### Database Backups

**Neon Automatic Backups:**
- Daily automatic backups included
- Backup retention: 30 days
- Manual backup: Neon Dashboard

**Supabase Automatic Backups:**
- Daily backups included
- Backup retention: 7 days
- Point-in-time recovery available

### Performance Monitoring

1. **Railway Analytics:**
   - CPU usage
   - Memory usage
   - Request count
   - Response time

2. **Vercel Analytics:**
   - Response times
   - Request count
   - Error rate
   - Traffic patterns

### Update Dependencies

```bash
# Check for updates
npm outdated

# Update packages
npm update

# For major versions
npm install express@latest

# Commit and push to trigger deployment
git push origin main
```

---

## Troubleshooting

### Issue: "Failed to connect to database"

**Solution:**
1. Verify DATABASE_URL is correct
2. Check database host is accessible
3. Ensure SSL mode is configured
4. Verify IP whitelist (if applicable)

```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

### Issue: "CORS error in browser"

**Solution:**
1. Check CORS_ORIGIN environment variable
2. Include protocol in origin: `https://domain.com`
3. No trailing slash: `https://domain.com` not `https://domain.com/`
4. Update Railway environment and redeploy

```bash
railway up --force
```

### Issue: "API not found (404)"

**Solution:**
1. Verify backend is running: `curl https://api.example.com/health`
2. Check API routes in backend
3. Verify routing in index.js
4. Check Railway logs: `railway logs`

### Issue: "Blank Vercel frontend"

**Solution:**
1. Check Vercel build logs
2. Verify dist folder is created
3. Check VITE_API_URL is set
4. Verify base path in vite.config.js

```bash
# Test build locally
cd frontend
npm run build
npm run preview
```

### Issue: "Database migration failed"

**Solution:**
1. Check migration scripts
2. Verify database URL
3. Run manually:

```bash
# Connect via Railway
railway run bash

# Run migrations
npm run prisma:migrate
```

---

## Rollback Procedure

### Railway Rollback

```bash
# View deployment history
railway deployments

# Rollback to previous
railway rollback <deployment-id>
```

### Vercel Rollback

1. Go to Vercel → Deployments
2. Click on previous deployment
3. Click "Promote to Production"

### Database Rollback

**Neon:**
1. Dashboard → Backups
2. Select restore point
3. Click Restore

**Supabase:**
1. Database → Backups
2. Select backup
3. Restore to branch

---

## Performance Optimization

### Backend

```env
# Enable compression
COMPRESSION_LEVEL=6

# Connection pooling
DATABASE_POOL_MIN=2
DATABASE_POOL_MAX=20

# Caching
ENABLE_CACHE=true
CACHE_TTL=3600
```

### Frontend

- Use code splitting (configured in vite.config.js)
- Enable lazy loading for routes
- Compress images and assets
- Minify and bundle CSS/JS
- Enable HTTP/2 push on Vercel

---

## Support & Resources

- **Railway Docs:** https://docs.railway.app
- **Vercel Docs:** https://vercel.com/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **Neon Docs:** https://neon.tech/docs
- **Supabase Docs:** https://supabase.com/docs

---

**Last Updated:** 2024
**Maintained by:** Your Team
