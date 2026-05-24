import express from 'express';
import { PrismaClient } from '@prisma/client';
import { generateInvoiceNumber } from '../../utils/helpers.js';

const router = express.Router();
const prisma = new PrismaClient();

// Get all sales invoices
router.get('/', async (req, res) => {
  try {
    const { page = 1, limit = 10, status = '', customerId = '' } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      ...(status && { status }),
      ...(customerId && { customerId })
    };

    const [invoices, total] = await Promise.all([
      prisma.salesInvoice.findMany({
        where,
        include: {
          customer: true,
          items: { include: { product: true } },
          payments: true
        },
        skip,
        take: parseInt(limit),
        orderBy: { invoiceDate: 'desc' }
      }),
      prisma.salesInvoice.count({ where })
    ]);

    res.json({
      data: invoices,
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

// Create sales invoice
router.post('/', async (req, res) => {
  try {
    const { customerId, items, discountAmount = 0, notes } = req.body;
    const invoiceNumber = await generateInvoiceNumber('INV');

    if (!customerId || !items || items.length === 0) {
      return res.status(400).json({ error: 'Customer and items are required' });
    }

    let subtotal = 0;
    let taxAmount = 0;

    const invoiceItems = await Promise.all(
      items.map(async (item) => {
        const product = await prisma.product.findUnique({ where: { id: item.productId } });
        const lineTotal = product.sellingPrice * item.quantity;
        subtotal += lineTotal;
        return {
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: product.sellingPrice,
          lineTotal
        };
      })
    );

    const company = await prisma.company.findFirst();
    taxAmount = subtotal * (company?.taxRate || 0.15);
    const totalAmount = subtotal + taxAmount - discountAmount;

    const invoice = await prisma.salesInvoice.create({
      data: {
        invoiceNumber,
        customerId,
        agentId: req.user.id,
        invoiceDate: new Date(),
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        subtotal,
        taxAmount,
        discountAmount,
        totalAmount,
        notes,
        items: {
          create: invoiceItems
        }
      },
      include: {
        customer: true,
        items: { include: { product: true } }
      }
    });

    // Update customer balance
    await prisma.customer.update({
      where: { id: customerId },
      data: { accountBalance: { increment: totalAmount } }
    });

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get invoice by ID
router.get('/:id', async (req, res) => {
  try {
    const invoice = await prisma.salesInvoice.findUnique({
      where: { id: req.params.id },
      include: {
        customer: true,
        items: { include: { product: true } },
        payments: true
      }
    });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Record payment
router.post('/:id/payment', async (req, res) => {
  try {
    const { amount, paymentMethod, reference } = req.body;
    const invoiceId = req.params.id;

    const invoice = await prisma.salesInvoice.findUnique({ where: { id: invoiceId } });

    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const payment = await prisma.payment.create({
      data: {
        invoiceId,
        amount: parseFloat(amount),
        paymentMethod,
        reference
      }
    });

    const newPaidAmount = invoice.paidAmount + parseFloat(amount);
    const status = newPaidAmount >= invoice.totalAmount ? 'PAID' : 'PARTIALLY_PAID';

    await prisma.salesInvoice.update({
      where: { id: invoiceId },
      data: {
        paidAmount: newPaidAmount,
        status
      }
    });

    // Update customer balance
    await prisma.customer.update({
      where: { id: invoice.customerId },
      data: { accountBalance: { decrement: parseFloat(amount) } }
    });

    res.json(payment);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
