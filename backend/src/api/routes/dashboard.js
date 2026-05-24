import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Get dashboard data
router.get('/', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalSales, totalPurchases, topProducts, recentInvoices, lowStockProducts, warehouses] = await Promise.all([
      prisma.salesInvoice.aggregate({
        where: { invoiceDate: { gte: today, lt: tomorrow } },
        _sum: { totalAmount: true },
        _count: true
      }),
      prisma.purchaseOrder.aggregate({
        where: { orderDate: { gte: today, lt: tomorrow } },
        _sum: { totalAmount: true }
      }),
      prisma.salesInvoiceItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true },
        take: 5
      }),
      prisma.salesInvoice.findMany({
        orderBy: { invoiceDate: 'desc' },
        take: 5,
        include: { customer: true }
      }),
      prisma.product.findMany({
        where: {
          totalQuantity: {
            lte: prisma.product.fields.minimumStock
          }
        },
        take: 5
      }),
      prisma.warehouse.findMany({
        include: {
          stocks: { select: { quantity: true } }
        }
      })
    ]);

    // Get top products details
    const topProductDetails = await Promise.all(
      topProducts.map(tp => 
        prisma.product.findUnique({
          where: { id: tp.productId },
          select: { name: true, sku: true }
        })
      )
    );

    res.json({
      todaySales: {
        count: totalSales._count,
        total: totalSales._sum.totalAmount || 0
      },
      todayPurchases: {
        total: totalPurchases._sum.totalAmount || 0
      },
      topProducts: topProductDetails.map((p, i) => ({
        ...p,
        quantity: topProducts[i]._sum.quantity
      })),
      recentInvoices,
      lowStockAlerts: lowStockProducts,
      warehousesSummary: warehouses.map(w => ({
        id: w.id,
        name: w.name,
        totalItems: w.stocks.reduce((sum, s) => sum + s.quantity, 0)
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
