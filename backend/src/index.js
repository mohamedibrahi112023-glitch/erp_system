import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { authenticateToken } from './api/middleware/auth.js';
import { errorHandler } from './api/middleware/errorHandler.js';

// API Routes
import authRoutes from './api/routes/auth.js';
import userRoutes from './api/routes/users.js';
import customerRoutes from './api/routes/customers.js';
import supplierRoutes from './api/routes/suppliers.js';
import productRoutes from './api/routes/products.js';
import warehouseRoutes from './api/routes/warehouses.js';
import salesRoutes from './api/routes/sales.js';
import purchaseRoutes from './api/routes/purchases.js';
import accountingRoutes from './api/routes/accounting.js';
import reportRoutes from './api/routes/reports.js';
import dashboardRoutes from './api/routes/dashboard.js';

dotenv.config();

const app = express();
const prisma = new PrismaClient();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Public Routes
app.use('/api/auth', authRoutes);

// Protected Routes
app.use('/api/users', authenticateToken, userRoutes);
app.use('/api/customers', authenticateToken, customerRoutes);
app.use('/api/suppliers', authenticateToken, supplierRoutes);
app.use('/api/products', authenticateToken, productRoutes);
app.use('/api/warehouses', authenticateToken, warehouseRoutes);
app.use('/api/sales', authenticateToken, salesRoutes);
app.use('/api/purchases', authenticateToken, purchaseRoutes);
app.use('/api/accounting', authenticateToken, accountingRoutes);
app.use('/api/reports', authenticateToken, reportRoutes);
app.use('/api/dashboard', authenticateToken, dashboardRoutes);

// Global error handler
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export { app, prisma };
