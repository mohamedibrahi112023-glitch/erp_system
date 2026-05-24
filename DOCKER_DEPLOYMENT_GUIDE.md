# ERP System - Docker Deployment Guide

## Docker Overview

Complete guide for containerizing and deploying the ERP system using Docker and Docker Compose.

**Table of Contents:**
1. [Docker Installation](#docker-installation)
2. [Building Docker Images](#building-docker-images)
3. [Docker Compose Setup](#docker-compose-setup)
4. [Local Development with Docker](#local-development-with-docker)
5. [Production Deployment](#production-deployment)
6. [Docker Best Practices](#docker-best-practices)
7. [Troubleshooting](#troubleshooting)

---

## Docker Installation

### Windows

1. Download Docker Desktop: https://www.docker.com/products/docker-desktop
2. Install and restart computer
3. Enable WSL 2 backend (if prompted)
4. Verify installation:

```powershell
docker --version
docker run hello-world
```

### macOS

```bash
# Using Homebrew
brew install --cask docker

# Or download from https://www.docker.com/products/docker-desktop
docker --version
docker run hello-world
```

### Linux (Ubuntu/Debian)

```bash
sudo apt-get update
sudo apt-get install docker.io docker-compose

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Verify
docker --version
docker run hello-world
```

---

## Building Docker Images

### Backend Image

**Build command:**
```bash
cd backend
docker build -t erp-backend:latest -f Dockerfile .

# With specific tag
docker build -t erp-backend:1.0.0 -f Dockerfile .
```

**View images:**
```bash
docker images | grep erp
```

**Run backend container:**
```bash
docker run -d \
  --name erp-backend \
  -p 5000:5000 \
  -e DATABASE_URL=postgresql://... \
  -e JWT_SECRET=your_secret \
  erp-backend:latest
```

### Frontend Image

**Build command:**
```bash
cd frontend
docker build -t erp-frontend:latest -f Dockerfile .
```

**Run frontend container:**
```bash
docker run -d \
  --name erp-frontend \
  -p 3000:3000 \
  -e VITE_API_URL=http://localhost:5000/api \
  erp-frontend:latest
```

---

## Docker Compose Setup

### Quick Start

**Start all services:**
```bash
docker-compose up -d
```

**Check status:**
```bash
docker-compose ps
```

**View logs:**
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
```

**Stop services:**
```bash
docker-compose down
```

### Configuration

**docker-compose.yml** includes:
- PostgreSQL database
- Backend API
- Frontend application
- Networks and volumes
- Health checks
- Automatic restarts

**Environment variables:**

Create `.env` in root directory:
```env
NODE_ENV=development
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=erp_db
JWT_SECRET=your_development_secret
CORS_ORIGIN=http://localhost:3000
VITE_API_URL=http://localhost:5000/api
```

### Database Setup with Docker

**First time setup:**
```bash
# Start only database
docker-compose up -d postgres

# Wait for database to be ready
docker-compose exec postgres pg_isready

# Run migrations
docker-compose exec backend npm run prisma:migrate

# Seed database
docker-compose exec backend npm run prisma:seed
```

---

## Local Development with Docker

### Development Workflow

**Start all services:**
```bash
docker-compose up
```

This starts:
- PostgreSQL on port 5432
- Backend API on port 5000
- Frontend on port 3000

**Access services:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- PostgreSQL: localhost:5432

### Database Access

**Connect to PostgreSQL:**
```bash
# Using psql in container
docker-compose exec postgres psql -U postgres -d erp_db

# SQL commands
SELECT * FROM "User";
SELECT * FROM "Customer";
```

**Using Database GUI:**
- Download DBeaver: https://dbeaver.io
- Connection string: `postgresql://postgres:postgres@localhost:5432/erp_db`

### Backend Development

**Enable hot reload:**
```bash
# Backend uses npm run dev with --watch
# Changes auto-reload in container

docker-compose logs -f backend
```

**Access backend logs:**
```bash
docker-compose logs backend

# Real-time logs
docker-compose logs -f backend
```

### Frontend Development

**Enable hot reload:**
```bash
# Frontend uses npm run dev with Vite HMR
# Changes trigger hot module replacement

docker-compose logs -f frontend
```

### Rebuild Services

**After package.json changes:**
```bash
# Rebuild and restart
docker-compose up --build

# Or rebuild specific service
docker-compose build backend
docker-compose up backend
```

---

## Production Deployment

### Pre-deployment Checklist

```bash
# ✅ Test locally
docker-compose up --build

# ✅ Verify all endpoints
curl http://localhost:5000/health
curl http://localhost:3000

# ✅ Run tests
docker-compose exec backend npm run lint

# ✅ Check logs for errors
docker-compose logs backend
```

### Docker Swarm Deployment

**Initialize Swarm:**
```bash
docker swarm init
```

**Deploy stack:**
```bash
docker stack deploy -c docker-compose.yml erp-system
```

**Monitor:**
```bash
docker stack services erp-system
docker stack ps erp-system
```

### Kubernetes Deployment

**Create deployment manifest:**

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: erp-backend
spec:
  replicas: 2
  selector:
    matchLabels:
      app: erp-backend
  template:
    metadata:
      labels:
        app: erp-backend
    spec:
      containers:
      - name: backend
        image: erp-backend:latest
        ports:
        - containerPort: 5000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
```

**Deploy:**
```bash
kubectl apply -f backend-deployment.yaml
```

### Docker Registry

**Push image to Docker Hub:**
```bash
# Login
docker login

# Tag image
docker tag erp-backend:latest username/erp-backend:latest

# Push
docker push username/erp-backend:latest
```

**Pull and run:**
```bash
docker run -d username/erp-backend:latest
```

---

## Docker Best Practices

### Image Optimization

**Multi-stage builds:**
- ✅ Reduces image size
- ✅ Separates build from runtime
- ✅ Only runtime dependencies in final image

**Alpine base images:**
- ✅ Smaller size (5MB vs 100MB+)
- ✅ Reduced attack surface
- ✅ Faster deployment

**Layer caching:**
```dockerfile
# Order matters for caching
FROM node:18-alpine

# Dependencies layer (cached if not changed)
COPY package*.json ./
RUN npm install

# Source layer (often changes)
COPY . .

# Build layer
RUN npm run build
```

### Security Best Practices

**Run as non-root:**
```dockerfile
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nodejs -u 1001
USER nodejs
```

**Minimal dependencies:**
```dockerfile
# ✅ Only production dependencies
RUN npm ci --only=production

# ❌ Avoid
RUN npm install  # Includes dev dependencies
```

**Health checks:**
```dockerfile
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
  CMD curl -f http://localhost:5000/health
```

### Resource Limits

**Set resource limits:**
```yaml
services:
  backend:
    resources:
      limits:
        cpus: '1'
        memory: 512M
      reservations:
        cpus: '0.5'
        memory: 256M
```

### Logging

**Centralize logs:**
```bash
# View service logs
docker-compose logs backend

# Save logs to file
docker-compose logs backend > backend.log

# Stream logs
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend
```

---

## Troubleshooting

### Container Won't Start

**Check logs:**
```bash
docker logs container_name
docker-compose logs backend
```

**Common causes:**
- Port already in use
- Environment variables missing
- Dependency service not ready

**Solution:**
```bash
# Stop conflicting container
docker stop $(docker ps -a | grep 5000 | awk '{print $1}')

# Remove and recreate
docker-compose down
docker-compose up --build
```

### Database Connection Error

**Check database is running:**
```bash
docker-compose ps postgres

# Verify connection
docker-compose exec postgres pg_isready
```

**Reset database:**
```bash
docker-compose down -v  # -v removes volumes
docker-compose up

# Re-run migrations
docker-compose exec backend npm run prisma:migrate
```

### Out of Memory

**Increase Docker memory:**

**Windows/Mac:**
1. Docker Desktop → Settings → Resources
2. Increase Memory slider
3. Click Apply & Restart

**Linux:**
- Set via cgroups or systemd

**Monitor usage:**
```bash
docker stats
docker-compose stats
```

### Image Build Fails

**Check Dockerfile:**
```bash
docker build --no-cache -t erp-backend:latest -f Dockerfile .
```

**Clear build cache:**
```bash
docker builder prune
```

### Network Issues

**Check network:**
```bash
docker network ls
docker network inspect erp-network
```

**Service can't reach another:**
```bash
# Use service name as hostname
# e.g., frontend connects to backend:5000 (not localhost:5000)
```

---

## Performance Optimization

### Reduce Image Size

```bash
# Check current size
docker images

# Use alpine variants (much smaller)
# FROM node:18-alpine  # ~150MB vs ~900MB
```

### Layer Caching

```dockerfile
# Put frequently changing code last
COPY package*.json ./
RUN npm ci

COPY . .
```

### Network Optimization

```yaml
networks:
  erp-network:
    driver: bridge
```

---

## Cleanup

**Remove unused resources:**
```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune

# Remove unused volumes
docker volume prune

# Remove all unused (containers, images, networks, volumes)
docker system prune -a
```

---

## Commands Quick Reference

```bash
# Build
docker build -t image:tag .

# Run
docker run -d -p 5000:5000 image:tag

# Docker Compose
docker-compose up -d              # Start services
docker-compose down               # Stop services
docker-compose logs -f backend    # View logs
docker-compose exec backend bash  # Access container

# Management
docker ps                         # List running containers
docker images                     # List images
docker stats                      # Resource usage
docker system prune              # Cleanup

# Debugging
docker logs container_id          # View logs
docker exec container_id bash     # Execute command
docker inspect container_id       # View details
```

---

**Last Updated:** 2024
**Maintained by:** DevOps Team
