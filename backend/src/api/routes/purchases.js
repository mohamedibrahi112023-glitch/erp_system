import express from 'express';
import { PrismaClient } from '@prisma/client';
import { generatePONumber } from '../../utils/helpers.js';

const router = express.Router();
const prisma = new PrismaClient();

// Get all purchase orders
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', supplierId = '' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      ...(status && { status }),
      ...(supplierId && { supplierId })
    };

    const [orders, total] = await Promise.all([
      prisma.purchaseOrder.findMany({
        where,
        include: {
          supplier: true,
          items: { include: { product: true } }
        },
        skip,
        take: parseInt(limit),
        orderBy: { orderDate: 'desc' }
      }),
      prisma.purchaseOrder.count({ where })
    ]);

    res.json({
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create purchase order
router.post('/', async (req, res) => {
  try {
    const { supplierId, items, discountAmount = 0, notes } = req.body;
    const poNumber = await generatePONumber();

    if (!supplierId || !items || items.length === 0) {
      return res.status(400).json({ error: 'Supplier and items are required' });
    }

    let subtotal = 0;
    let taxAmount = 0;

    const poItems = await Promise.all(
      items.map(async (item) => {
        const product = await prisma.product.findUnique({ where: { id: item.productId } });
        const lineTotal = product.costPrice * item.quantity;
        subtotal += lineTotal;
        return {
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: product.costPrice,
          lineTotal
        };
      })
    );

    const company = await prisma.company.findFirst();
    taxAmount = subtotal * (company?.taxRate || 0.15);
    const totalAmount = subtotal + taxAmount - discountAmount;

    const order = await prisma.purchaseOrder.create({
      data: {
        poNumber,
        supplierId,
        agentId: req.user.id,
        orderDate: new Date(),
        expectedDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        notes,
        items: {
          create: poItems
        }
      },
      include: {
        supplier: true,
        items: { include: { product: true } }
      }
    });

    // Update supplier balance
    await prisma.supplier.update({
      where: { id: supplierId },
      data: { accountBalance: { increment: totalAmount } }
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get PO by ID
router.get('/:id', async (req, res) => {
  try {
    const order = await prisma.purchaseOrder.findUnique({
      where: { id: req.params.id },
      include: {
        supplier: true,
        items: { include: { product: true } }
      }
    });

    if (!order) {
      return res.status(404).json({ error: 'Purchase order not found' });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
