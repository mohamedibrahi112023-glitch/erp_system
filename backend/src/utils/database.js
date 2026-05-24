import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Middleware for request logging
export const requestLogger = (req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
};

// Ensure database connection
export const ensureDatabase = async () => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    console.log('Database connection successful');
  } catch (error) {
    console.error('Database connection failed:', error);
    process.exit(1);
  }
};

export default prisma;
