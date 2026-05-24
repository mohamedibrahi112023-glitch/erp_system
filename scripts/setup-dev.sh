#!/bin/bash

# ===================================================
# ERP System - Local Development Setup Script
# ===================================================

set -e

echo "🚀 Starting ERP System Development Setup..."

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check prerequisites
echo -e "${BLUE}📋 Checking prerequisites...${NC}"

if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18 or higher."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

if ! command -v docker &> /dev/null; then
    echo "⚠️  Docker is not installed. Database setup will be skipped."
fi

NODE_VERSION=$(node -v)
echo -e "${GREEN}✅ Node.js ${NODE_VERSION} found${NC}"

# Setup Backend
echo -e "${BLUE}📦 Setting up Backend...${NC}"
cd backend

if [ ! -f .env ]; then
    cp .env.example .env
    echo -e "${GREEN}✅ Created .env file${NC}"
fi

npm install
echo -e "${GREEN}✅ Backend dependencies installed${NC}"

# Setup Frontend
echo -e "${BLUE}📦 Setting up Frontend...${NC}"
cd ../frontend

if [ ! -f .env.local ]; then
    cp .env.example .env.local
    echo -e "${GREEN}✅ Created .env.local file${NC}"
fi

npm install
echo -e "${GREEN}✅ Frontend dependencies installed${NC}"

cd ..

echo -e "${GREEN}✅ All setup complete!${NC}"
echo ""
echo -e "${BLUE}📝 Next steps:${NC}"
echo "1. Start PostgreSQL (or use Docker):"
echo "   docker run --name erp-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:15-alpine"
echo ""
echo "2. Setup backend database:"
echo "   cd backend"
echo "   npm run prisma:migrate"
echo "   npm run prisma:seed"
echo "   npm run dev"
echo ""
echo "3. In another terminal, start frontend:"
echo "   cd frontend"
echo "   npm run dev"
echo ""
echo "4. Open http://localhost:3000"
echo ""
echo -e "${YELLOW}Login with:${NC}"
echo "Email: admin@erp.com"
echo "Password: admin123"
