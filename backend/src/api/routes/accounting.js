import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Get accounting dashboard
router.get('/dashboard', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalRevenue, totalExpenses, totalAssets] = await Promise.all([
      prisma.salesInvoice.aggregate({
        where: { invoiceDate: { gte: today, lt: tomorrow }, status: 'PAID' },
        _sum: { totalAmount: true }
      }),
      prisma.expense.aggregate({
        where: { expenseDate: { gte: today, lt: tomorrow }, status: 'PAID' },
        _sum: { amount: true }
      }),
      prisma.chartOfAccount.aggregate({
        where: { type: 'ASSET' },
        _sum: { balance: true }
      })
    ]);

    res.json({
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      totalExpenses: totalExpenses._sum.amount || 0,
      totalAssets: totalAssets._sum.balance || 0,
      netIncome: (totalRevenue._sum.totalAmount || 0) - (totalExpenses._sum.amount || 0)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get chart of accounts
router.get('/accounts', async (req, res) => {
  try {
    const accounts = await prisma.chartOfAccount.findMany({
      orderBy: { code: 'asc' }
    });

    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create chart of account
router.post('/accounts', async (req, res) => {
  try {
    const { code, name, type, description } = req.body;

    const account = await prisma.chartOfAccount.create({
      data: {
        code,
        name,
        type,
        description
      }
    });

    res.status(201).json(account);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create journal entry
router.post('/journal', async (req, res) => {
  try {
    const { entryDate, reference, description, lines } = req.body;

    if (!lines || lines.length === 0) {
      return res.status(400).json({ error: 'Journal lines are required' });
    }

    const total = lines.reduce((sum, line) => sum + (line.debit - line.credit), 0);

    if (Math.abs(total) > 0.01) {
      return res.status(400).json({ error: 'Journal entry must be balanced' });
    }

    const entry = await prisma.journalEntry.create({
      data: {
        entryDate: new Date(entryDate),
        reference,
        description,
        total: lines.reduce((sum, line) => sum + line.debit, 0),
        lines: {
          create: lines
        }
      },
      include: { lines: true }
    });

    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get profit & loss report
router.get('/reports/pl', async (req, res) => {
  try {
    const revenues = await prisma.salesInvoice.aggregate({
      where: { status: 'PAID' },
      _sum: { totalAmount: true }
    });

    const expenses = await prisma.expense.aggregate({
      where: { status: 'PAID' },
      _sum: { amount: true }
    });

    const netIncome = (revenues._sum.totalAmount || 0) - (expenses._sum.amount || 0);

    res.json({
      revenues: revenues._sum.totalAmount || 0,
      expenses: expenses._sum.amount || 0,
      netIncome
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
