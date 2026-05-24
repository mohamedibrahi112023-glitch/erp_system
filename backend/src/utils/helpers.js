import jwt from 'jsonwebtoken';
import bcryptjs from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const createToken = (user) => {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET || 'secret',
    { expiresIn: '24h' }
  );
};

export const hashPassword = async (password) => {
  const salt = await bcryptjs.genSalt(10);
  return await bcryptjs.hash(password, salt);
};

export const comparePasswords = async (password, hashedPassword) => {
  return await bcryptjs.compare(password, hashedPassword);
};

export const generateInvoiceNumber = async (prefix) => {
  const today = new Date().toISOString().split('T')[0].replace(/-/g, '');
  const count = await prisma.salesInvoice.count();
  return `${prefix}-${today}-${String(count + 1).padStart(4, '0')}`;
};

export const generatePONumber = async () => {
  const count = await prisma.purchaseOrder.count();
  const year = new Date().getFullYear();
  return `PO-${year}-${String(count + 1).padStart(5, '0')}`;
};
