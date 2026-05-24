#!/bin/bash

# ===================================================
# ERP System - Production Deployment to Railway
# ===================================================

set -e

echo "🚀 Starting Production Deployment to Railway..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check prerequisites
if ! command -v railway &> /dev/null; then
    echo -e "${RED}❌ Railway CLI is not installed.${NC}"
    echo "Install it with: npm install -g @railway/cli"
    exit 1
fi

# Validate environment variables
if [ -z "$RAILWAY_TOKEN" ]; then
    echo -e "${RED}❌ RAILWAY_TOKEN is not set${NC}"
    exit 1
fi

echo -e "${BLUE}📋 Pre-deployment checks...${NC}"

# Check if .env.production exists
if [ ! -f backend/.env.production ]; then
    echo -e "${YELLOW}⚠️  backend/.env.production not found${NC}"
    echo "Please create it with production settings"
    exit 1
fi

# Build backend
echo -e "${BLUE}🔨 Building backend...${NC}"
cd backend
npm ci --only=production
npm run prisma:generate
cd ..

# Run linting
echo -e "${BLUE}🧹 Running linting...${NC}"
cd backend
npm run lint || echo -e "${YELLOW}⚠️  Linting warnings found${NC}"
cd ..

# Deploy to Railway
echo -e "${BLUE}🚀 Deploying to Railway...${NC}"
railway up --service backend

# Wait for deployment
sleep 10

# Get Railway URL
RAILWAY_URL=$(railway status --service backend | grep "URL" | cut -d' ' -f2)

echo -e "${GREEN}✅ Backend deployed successfully!${NC}"
echo "URL: $RAILWAY_URL"

# Deploy migrations
echo -e "${BLUE}📊 Running database migrations...${NC}"
railway run npm run prisma:migrate

echo -e "${BLUE}🌱 Seeding database...${NC}"
railway run npm run prisma:seed

echo -e "${GREEN}✅ Production deployment complete!${NC}"
echo ""
echo -e "${BLUE}📝 Deployment Summary:${NC}"
echo "Service: Backend"
echo "URL: $RAILWAY_URL"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Update CORS_ORIGIN in Railway with frontend URL"
echo "2. Deploy frontend to Vercel"
echo "3. Update VITE_API_URL in Vercel with Railway URL"
echo "4. Test the complete application"
