import { PrismaClient } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create company
  const company = await prisma.company.upsert({
    where: { id: '1' },
    update: {},
    create: {
      id: '1',
      name: 'Premium Retail Corp',
      email: 'info@retailcorp.com',
      phone: '+1-555-0100',
      address: '123 Commerce Street',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA',
      taxId: 'TAX123456',
      currency: 'USD',
      taxRate: 0.15,
      language: 'en'
    }
  });

  // Create users
  const adminPassword = await bcryptjs.hash('admin123', 10);
  const userPassword = await bcryptjs.hash('user123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@erp.com' },
    update: {},
    create: {
      email: 'admin@erp.com',
      username: 'admin',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: 'ADMIN'
    }
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@erp.com' },
    update: {},
    create: {
      email: 'manager@erp.com',
      username: 'manager',
      password: userPassword,
      firstName: 'Manager',
      lastName: 'User',
      role: 'MANAGER'
    }
  });

  const cashier = await prisma.user.upsert({
    where: { email: 'cashier@erp.com' },
    update: {},
    create: {
      email: 'cashier@erp.com',
      username: 'cashier',
      password: userPassword,
      firstName: 'Cashier',
      lastName: 'User',
      role: 'CASHIER'
    }
  });

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { name: 'Electronics' },
      update: {},
      create: { name: 'Electronics', description: 'Electronic products' }
    }),
    prisma.category.upsert({
      where: { name: 'Clothing' },
      update: {},
      create: { name: 'Clothing', description: 'Apparel and clothing' }
    }),
    prisma.category.upsert({
      where: { name: 'Home & Garden' },
      update: {},
      create: { name: 'Home & Garden', description: 'Home and garden items' }
    })
  ]);

  // Create brands
  const brands = await Promise.all([
    prisma.brand.upsert({
      where: { name: 'TechPro' },
      update: {},
      create: { name: 'TechPro' }
    }),
    prisma.brand.upsert({
      where: { name: 'StyleMax' },
      update: {},
      create: { name: 'StyleMax' }
    })
  ]);

  // Create units
  const units = await Promise.all([
    prisma.unit.upsert({
      where: { name: 'Piece' },
      update: {},
      create: { name: 'Piece', symbol: 'pc' }
    }),
    prisma.unit.upsert({
      where: { name: 'Box' },
      update: {},
      create: { name: 'Box', symbol: 'box' }
    }),
    prisma.unit.upsert({
      where: { name: 'Kilogram' },
      update: {},
      create: { name: 'Kilogram', symbol: 'kg' }
    })
  ]);

  // Create warehouses
  const warehouse1 = await prisma.warehouse.upsert({
    where: { name: 'Main Warehouse' },
    update: {},
    create: {
      name: 'Main Warehouse',
      location: 'Downtown',
      address: '123 Main St',
      manager: 'John Doe'
    }
  });

  const warehouse2 = await prisma.warehouse.upsert({
    where: { name: 'Secondary Warehouse' },
    update: {},
    create: {
      name: 'Secondary Warehouse',
      location: 'Uptown',
      address: '456 Secondary Ave',
      manager: 'Jane Smith'
    }
  });

  // Create products
  const products = await Promise.all([
    prisma.product.upsert({
      where: { sku: 'SKU001' },
      update: {},
      create: {
        sku: 'SKU001',
        name: 'Laptop Pro 15"',
        categoryId: categories[0].id,
        brandId: brands[0].id,
        unitId: units[0].id,
        costPrice: 800,
        sellingPrice: 1200,
        minimumStock: 5
      }
    }),
    prisma.product.upsert({
      where: { sku: 'SKU002' },
      update: {},
      create: {
        sku: 'SKU002',
        name: 'Wireless Mouse',
        categoryId: categories[0].id,
        brandId: brands[0].id,
        unitId: units[0].id,
        costPrice: 20,
        sellingPrice: 45,
        minimumStock: 20
      }
    }),
    prisma.product.upsert({
      where: { sku: 'SKU003' },
      update: {},
      create: {
        sku: 'SKU003',
        name: 'Cotton T-Shirt',
        categoryId: categories[1].id,
        brandId: brands[1].id,
        unitId: units[0].id,
        costPrice: 10,
        sellingPrice: 25,
        minimumStock: 30
      }
    })
  ]);

  // Create customers
  const customers = await Promise.all([
    prisma.customer.upsert({
      where: { email: 'john@customer.com' },
      update: {},
      create: {
        name: 'John Johnson',
        email: 'john@customer.com',
        phone: '+1-555-0101',
        address: '789 Customer Lane',
        city: 'New York',
        creditLimit: 10000
      }
    }),
    prisma.customer.upsert({
      where: { email: 'jane@customer.com' },
      update: {},
      create: {
        name: 'Jane Brown',
        email: 'jane@customer.com',
        phone: '+1-555-0102',
        address: '321 Buyer Street',
        city: 'Boston',
        creditLimit: 5000
      }
    })
  ]);

  // Create suppliers
  const suppliers = await Promise.all([
    prisma.supplier.upsert({
      where: { email: 'supply@supplier1.com' },
      update: {},
      create: {
        name: 'TechSupply Inc',
        email: 'supply@supplier1.com',
        phone: '+1-555-0201',
        address: '111 Supplier Road'
      }
    }),
    prisma.supplier.upsert({
      where: { email: 'orders@supplier2.com' },
      update: {},
      create: {
        name: 'Fashion Wholesale',
        email: 'orders@supplier2.com',
        phone: '+1-555-0202',
        address: '222 Wholesale Ave'
      }
    })
  ]);

  // Create chart of accounts
  await Promise.all([
    prisma.chartOfAccount.upsert({
      where: { code: '1000' },
      update: {},
      create: { code: '1000', name: 'Cash', type: 'ASSET' }
    }),
    prisma.chartOfAccount.upsert({
      where: { code: '1100' },
      update: {},
      create: { code: '1100', name: 'Accounts Receivable', type: 'ASSET' }
    }),
    prisma.chartOfAccount.upsert({
      where: { code: '2000' },
      update: {},
      create: { code: '2000', name: 'Accounts Payable', type: 'LIABILITY' }
    }),
    prisma.chartOfAccount.upsert({
      where: { code: '4000' },
      update: {},
      create: { code: '4000', name: 'Sales Revenue', type: 'REVENUE' }
    }),
    prisma.chartOfAccount.upsert({
      where: { code: '5000' },
      update: {},
      create: { code: '5000', name: 'Cost of Goods Sold', type: 'EXPENSE' }
    })
  ]);

  console.log('Database seeded successfully!');
  console.log('\nDefault Login Credentials:');
  console.log('Admin - Email: admin@erp.com, Password: admin123');
  console.log('Manager - Email: manager@erp.com, Password: user123');
  console.log('Cashier - Email: cashier@erp.com, Password: user123');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
