import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Sales report
router.get('/sales', async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const where = {
      ...(startDate && endDate && {
        invoiceDate: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      })
    };

    const [invoices, dailyTotals] = await Promise.all([
      prisma.salesInvoice.findMany({
        where,
        include: { items: true, customer: true }
      }),
      prisma.salesInvoice.groupBy({
        by: ['invoiceDate'],
        where,
        _sum: { totalAmount: true, subtotal: true }
      })
    ]);

    res.json({
      invoices,
      dailyTotals: dailyTotals.map(dt => ({
        date: dt.invoiceDate,
        total: dt._sum.totalAmount,
        subtotal: dt._sum.subtotal
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Inventory report
router.get('/inventory', async (req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        warehouseStocks: {
          include: { warehouse: true }
        }
      }
    });

    const lowStockProducts = products.filter(p => p.totalQuantity <= p.minimumStock);

    res.json({
      totalProducts: products.length,
      totalValue: products.reduce((sum, p) => sum + (p.totalQuantity * p.costPrice), 0),
      lowStockProducts
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Customer statement
router.get('/customer/:customerId', async (req, res) => {
  try {
    const transactions = await prisma.customerTransaction.findMany({
      where: { customerId: req.params.customerId },
      orderBy: { createdAt: 'asc' }
    });

    res.json(transactions);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
