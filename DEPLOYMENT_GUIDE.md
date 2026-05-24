# Deployment Guide

## Preparing for Production

### 1. Environment Configuration

Create a `.env.production` file with production settings:

```env
DATABASE_URL="postgresql://produser:strongpassword@prod-db-server:5432/erp_db_prod"
JWT_SECRET="generate-a-long-random-string-here-min-32-chars"
PORT=5000
NODE_ENV="production"
CORS_ORIGIN="https://yourdomain.com"
```

### 2. Database Preparation

#### Backup Strategy
```bash
# Backup database
pg_dump -U postgres -h localhost -d erp_db > backup_$(date +%Y%m%d_%H%M%S).sql

# Restore backup
psql -U postgres -h localhost -d erp_db < backup.sql
```

#### Performance Optimization
- Add indexes on frequently searched columns
- Set up connection pooling
- Enable query caching
- Regular VACUUM and ANALYZE

### 3. Backend Deployment

#### Option A: Deploy to Heroku

1. Install Heroku CLI
2. Create Heroku app: `heroku create erp-backend`
3. Add PostgreSQL: `heroku addons:create heroku-postgresql`
4. Set environment variables:
   ```bash
   heroku config:set JWT_SECRET="your-secret"
   ```
5. Deploy: `git push heroku main`

#### Option B: Deploy to AWS EC2

1. Launch EC2 instance (Ubuntu 20.04 or later)
2. Install Node.js and PostgreSQL
3. Clone repository
4. Setup PM2 for process management:
   ```bash
   npm install -g pm2
   pm2 start npm --name "erp-backend" -- start
   ```
5. Setup Nginx as reverse proxy
6. Setup SSL with Let's Encrypt

#### Option C: Deploy with Docker

Create `Dockerfile`:
```dockerfile
FROM node:18

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

RUN npm run prisma:generate

EXPOSE 5000

CMD ["npm", "start"]
```

Deploy with Docker Compose:
```bash
docker-compose up -d
```

### 4. Frontend Deployment

#### Build for Production
```bash
cd frontend
npm run build
```

#### Option A: Deploy to Vercel

1. Connect GitHub repository
2. Set environment variables
3. Automatic deployment on push

#### Option B: Deploy to AWS S3 + CloudFront

```bash
# Build
npm run build

# Upload to S3
aws s3 sync dist/ s3://your-bucket-name/

# Invalidate CloudFront
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/*"
```

#### Option C: Deploy to Netlify

1. Connect GitHub repository
2. Set build command: `npm run build`
3. Set publish directory: `dist`

### 5. SSL/TLS Certificate

#### Using Let's Encrypt (Certbot)
```bash
sudo apt-get install certbot python3-certbot-nginx

sudo certbot certonly --nginx -d yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### 6. Nginx Configuration

```nginx
server {
    listen 443 ssl;
    server_name yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 7. Monitoring & Logging

#### PM2 Monitoring
```bash
pm2 start npm --name "erp-backend" -- start
pm2 save
pm2 startup
pm2 monit
```

#### Log Rotation
```bash
pm2 install pm2-logrotate
```

#### CloudWatch (AWS)
- Setup CloudWatch agent
- Configure log groups
- Set up alarms

### 8. Database Backup & Recovery

#### Automated Backups
```bash
#!/bin/bash
# backup.sh
BACKUP_DIR="/backups/erp"
DATE=$(date +%Y%m%d_%H%M%S)

pg_dump -U produser -h prod-db -d erp_db > $BACKUP_DIR/backup_$DATE.sql

# Keep only last 30 days
find $BACKUP_DIR -name "backup_*" -mtime +30 -delete
```

Schedule with cron:
```bash
0 2 * * * /home/user/backup.sh
```

### 9. Security Checklist

- [ ] Change default credentials
- [ ] Set strong JWT_SECRET
- [ ] Enable HTTPS/SSL
- [ ] Setup firewall rules
- [ ] Enable CORS only for known domains
- [ ] Set secure database credentials
- [ ] Enable database backups
- [ ] Setup monitoring and alerts
- [ ] Configure rate limiting
- [ ] Enable request logging
- [ ] Setup WAF (Web Application Firewall)
- [ ] Regular security updates

### 10. Performance Optimization

#### Frontend
```bash
# Use compression
npm install compression

# Add caching headers in Nginx
add_header Cache-Control "public, max-age=3600" for static files;
```

#### Backend
- Implement database query optimization
- Use caching (Redis)
- Enable gzip compression
- Optimize image sizes
- Use CDN for static assets

### 11. Monitoring

#### Tools to Use
- **PM2 Plus** - Process monitoring
- **New Relic** - APM
- **Datadog** - Infrastructure monitoring
- **ELK Stack** - Logging
- **Sentry** - Error tracking
- **UptimeRobot** - Uptime monitoring

### 12. Scaling

#### Horizontal Scaling
```bash
# Run multiple instances
pm2 start npm --name "api-1" -- start
pm2 start npm --name "api-2" -- start

# Load balancing with Nginx
upstream api_servers {
    server localhost:5000;
    server localhost:5001;
}

server {
    location /api {
        proxy_pass http://api_servers;
    }
}
```

#### Database Scaling
- Implement read replicas
- Use connection pooling (PgBouncer)
- Implement caching layer (Redis)
- Shard data if needed

### 13. Disaster Recovery

#### RTO/RPO Goals
- RTO (Recovery Time Objective): < 1 hour
- RPO (Recovery Point Objective): < 15 minutes

#### Backup Strategy
- Daily automated backups
- Weekly full backups
- Monthly archive backups
- Test restore procedures quarterly

### 14. Deployment Checklist

Before deploying:
- [ ] All tests passing
- [ ] Code reviewed
- [ ] Database migrations tested
- [ ] Environment variables configured
- [ ] SSL certificate valid
- [ ] Backups created
- [ ] Monitoring configured
- [ ] Team notified
- [ ] Rollback plan ready
- [ ] Health checks configured

---

## Quick Deployment Script

```bash
#!/bin/bash

# Build backend
cd backend
npm install
npm run prisma:generate
npm run build

# Build frontend
cd ../frontend
npm install
npm run build

# Deploy
# Copy dist/ to server
# Copy backend to server
# Restart services
# Verify health checks

echo "Deployment complete!"
```

---

For production support and troubleshooting, consult the main README and API documentation.
