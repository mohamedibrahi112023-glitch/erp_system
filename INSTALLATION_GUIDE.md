# ERP System - Installation & Setup Guide

## Prerequisites

Before starting, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **PostgreSQL** (v14 or higher)
- **Git**

## Step 1: Database Setup

### Windows

1. Install PostgreSQL from https://www.postgresql.org/download/windows/
2. During installation, remember the password you set for the `postgres` user
3. PostgreSQL will run on `localhost:5432` by default

### macOS

```bash
# Using Homebrew
brew install postgresql
brew services start postgresql
```

### Linux (Ubuntu/Debian)

```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib
sudo service postgresql start
```

### Create Database

```bash
# Connect to PostgreSQL
psql -U postgres

# Create the ERP database
CREATE DATABASE erp_db;

# You can verify:
\l

# Exit
\q
```

## Step 2: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env` file:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/erp_db"
JWT_SECRET="your_secret_key_here_change_in_production"
PORT=5000
NODE_ENV="development"
```

### Run Migrations and Seed

```bash
# Generate Prisma client
npm run prisma:generate

# Create database tables
npm run prisma:migrate

# Seed with sample data
npm run prisma:seed

# Start backend server
npm run dev
```

The backend will be running on `http://localhost:5000`

## Step 3: Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be running on `http://localhost:3000`

## Step 4: Login

Navigate to http://localhost:3000 and use these credentials:

```
Email: admin@erp.com
Password: admin123
```

## 🐛 Troubleshooting

### PostgreSQL Connection Error

**Error:** `connect ECONNREFUSED 127.0.0.1:5432`

**Solution:**
1. Ensure PostgreSQL is running
2. Check the DATABASE_URL in .env
3. Verify database credentials

### Port Already in Use

**Error:** `listen EADDRINUSE: address already in use :::5000`

**Solution:**
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process (macOS/Linux)
kill -9 <PID>

# On Windows, use Task Manager to close the process
```

### Missing Dependencies

**Error:** `Cannot find module 'express'`

**Solution:**
```bash
npm install
```

### Prisma Issues

**Error:** `Schema validation error`

**Solution:**
```bash
npm run prisma:generate
npm run prisma:migrate
```

## 📦 Project Structure

```
app/
├── backend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── routes/         # API endpoints
│   │   │   ├── controllers/    # Business logic
│   │   │   └── middleware/     # Auth, error handling
│   │   ├── prisma/
│   │   │   └── seed.js         # Sample data
│   │   └── utils/
│   │       ├── helpers.js      # Utility functions
│   │       └── database.js     # DB utilities
│   ├── prisma/
│   │   └── schema.prisma       # Database schema
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/         # Header, Sidebar
│   │   │   ├── common/         # UI components
│   │   │   └── charts/         # Charts
│   │   ├── pages/              # Page components
│   │   ├── context/            # Auth, UI context
│   │   ├── api/                # API client
│   │   ├── hooks/              # Custom hooks
│   │   ├── styles/             # CSS
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   └── .gitignore
│
└── README.md
```

## 🔑 API Endpoints Reference

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Verify JWT token

### Management
- `GET/POST /api/customers` - Customer CRUD
- `GET/POST /api/suppliers` - Supplier CRUD
- `GET/POST /api/products` - Product CRUD
- `GET/POST /api/warehouses` - Warehouse CRUD
- `GET/POST /api/sales` - Sales invoices
- `GET/POST /api/purchases` - Purchase orders
- `GET /api/dashboard` - Dashboard data
- `GET /api/accounting/*` - Accounting operations
- `GET /api/reports/*` - Reports

## 📊 Database Schema Highlights

### Key Tables
- **users** - System users with roles
- **customers** - Customer information
- **suppliers** - Supplier information
- **products** - Product catalog
- **warehouses** - Warehouse locations
- **salesInvoices** - Sales transactions
- **purchaseOrders** - Purchase transactions
- **chartOfAccounts** - Accounting structure
- **journalEntries** - Accounting records

## 🎨 Frontend UI Overview

### Pages
- **Login/Register** - Authentication
- **Dashboard** - Overview with stats and charts
- **Customers** - Customer management
- **Suppliers** - Supplier management
- **Products** - Inventory management
- **Warehouses** - Warehouse overview
- **Sales** - Sales invoice management
- **Purchases** - Purchase order management
- **Accounting** - Financial management
- **Reports** - Business analytics
- **Settings** - System configuration

## 🚀 Development Workflow

### Backend Development

```bash
cd backend

# Start in watch mode
npm run dev

# Lint code
npm run lint

# Format code
npm run format
```

### Frontend Development

```bash
cd frontend

# Start dev server with HMR
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📝 Adding New Features

### Adding a New API Endpoint

1. Create controller in `backend/src/api/controllers/`
2. Create route in `backend/src/api/routes/`
3. Import and use route in `backend/src/index.js`

### Adding a New Page

1. Create component in `frontend/src/pages/`
2. Add route in `frontend/src/App.jsx`
3. Add menu item in `frontend/src/components/layout/Sidebar.jsx`

## 🔐 Security Best Practices

1. Change `JWT_SECRET` in production
2. Use strong database passwords
3. Enable HTTPS in production
4. Set up CORS properly for production
5. Keep dependencies updated
6. Use environment variables for sensitive data
7. Implement rate limiting
8. Add request validation

## 📱 Testing

### Test API Endpoints

Use tools like Postman or curl:

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@erp.com","password":"admin123"}'

# Get customers (using token from login)
curl -X GET http://localhost:5000/api/customers \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 🌐 Environment Configurations

### Development

```env
NODE_ENV=development
DEBUG=true
DATABASE_URL=postgresql://...
```

### Production

```env
NODE_ENV=production
DEBUG=false
DATABASE_URL=postgresql://...
CORS_ORIGIN=https://yourdomain.com
```

## 📞 Getting Help

- Check the README.md in the root directory
- Review existing code comments
- Check Prisma documentation: https://www.prisma.io/docs/
- Check React documentation: https://react.dev/
- Check Express documentation: https://expressjs.com/

## ✅ Checklist for First Run

- [ ] PostgreSQL installed and running
- [ ] Database created (erp_db)
- [ ] Backend dependencies installed
- [ ] .env file configured
- [ ] Prisma migrations completed
- [ ] Database seeded with sample data
- [ ] Backend running on port 5000
- [ ] Frontend dependencies installed
- [ ] Frontend running on port 3000
- [ ] Can login with admin@erp.com / admin123
- [ ] Dashboard displays correctly

---

Happy coding! 🚀
