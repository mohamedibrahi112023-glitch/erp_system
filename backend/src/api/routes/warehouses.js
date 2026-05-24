import express from 'express';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// Get all warehouses
router.get('/', async (req, res) => {
  try {
    const warehouses = await prisma.warehouse.findMany({
      include: {
        stocks: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(warehouses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get warehouse by ID
router.get('/:id', async (req, res) => {
  try {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id: req.params.id },
      include: {
        stocks: {
          include: { product: true },
          orderBy: { product: { name: 'asc' } }
        }
      }
    });

    if (!warehouse) {
      return res.status(404).json({ error: 'Warehouse not found' });
    }

    res.json(warehouse);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create warehouse
router.post('/', async (req, res) => {
  try {
    const { name, location, address, phone, manager, capacity } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    const warehouse = await prisma.warehouse.create({
      data: {
        name,
        location,
        address,
        phone,
        manager,
        capacity: capacity ? parseFloat(capacity) : null
      }
    });

    res.status(201).json(warehouse);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update warehouse
router.put('/:id', async (req, res) => {
  try {
    const warehouse = await prisma.warehouse.update({
      where: { id: req.params.id },
      data: req.body
    });

    res.json(warehouse);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get warehouse stock details
router.get('/:id/stock', async (req, res) => {
  try {
    const stocks = await prisma.warehouseStock.findMany({
      where: { warehouseId: req.params.id },
      include: {
        product: {
          include: { category: true }
        }
      },
      orderBy: { product: { name: 'asc' } }
    });

    res.json(stocks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
