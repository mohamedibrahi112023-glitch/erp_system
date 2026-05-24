#!/bin/bash

# ===================================================
# ERP System - Production Deployment to Vercel
# ===================================================

set -e

echo "🚀 Starting Production Deployment to Vercel..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check prerequisites
if ! command -v vercel &> /dev/null; then
    echo -e "${RED}❌ Vercel CLI is not installed.${NC}"
    echo "Install it with: npm install -g vercel"
    exit 1
fi

echo -e "${BLUE}📋 Pre-deployment checks...${NC}"

# Check if .env.production exists
if [ ! -f frontend/.env.production ]; then
    echo -e "${YELLOW}⚠️  frontend/.env.production not found${NC}"
    echo "Creating from .env.example..."
    cp frontend/.env.example frontend/.env.production
fi

# Install dependencies
echo -e "${BLUE}📦 Installing dependencies...${NC}"
cd frontend
npm ci
cd ..

# Build frontend
echo -e "${BLUE}🔨 Building frontend...${NC}"
cd frontend
npm run build
cd ..

# Run linting
echo -e "${BLUE}🧹 Running linting...${NC}"
cd frontend
npm run lint || echo -e "${YELLOW}⚠️  Linting warnings found${NC}"
cd ..

# Validate build artifacts
if [ ! -d "frontend/dist" ]; then
    echo -e "${RED}❌ Build failed - dist folder not found${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Build successful!${NC}"

# Deploy to Vercel
echo -e "${BLUE}🚀 Deploying to Vercel...${NC}"
cd frontend
vercel --prod --confirm
cd ..

echo -e "${GREEN}✅ Frontend deployed successfully!${NC}"

# Get Vercel deployment URL
echo -e "${BLUE}📝 Deployment Summary:${NC}"
echo "Service: Frontend"
echo "Check Vercel dashboard for deployment URL"
echo ""
echo -e "${YELLOW}Next Steps:${NC}"
echo "1. Update CORS_ORIGIN in Railway with Vercel URL"
echo "2. Set VITE_API_URL in Vercel environment variables"
echo "3. Verify backend connectivity"
echo "4. Test complete application flow"
