import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create company
  const company = await prisma.company.create({
    data: {
      name: 'Adyapan Edutech Pvt Ltd',
      email: 'support@adyapan.com',
      phone: '8179124566',
      gst: '36ABCDE1234F1Z5',
      address: 'Sattva Magnus, Sabza Colony, Toli Chowki',
      city: 'Hyderabad',
      state: 'Telangana',
      pincode: '500008',
    },
  });

  // Create admin user
  const hashedPassword = await bcrypt.hash('Admin@123', 12);
  await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'support@adyapan.com',
      password: hashedPassword,
      phone: '8179124566',
      role: 'OWNER',
      companyId: company.id,
    },
  });

  // Create staff/employee user
  const staffPassword = await bcrypt.hash('Staff@123', 12);
  await prisma.user.create({
    data: {
      name: 'Staff User',
      email: 'staff@adyapan.com',
      password: staffPassword,
      phone: '9876543211',
      role: 'EMPLOYEE',
      companyId: company.id,
    },
  });

  // Create categories
  const categories = ['Electronics', 'Accessories', 'Furniture', 'Stationery', 'Services'];
  for (const name of categories) {
    await prisma.category.create({
      data: { name, companyId: company.id },
    });
  }

  // Create sample customers
  const customers = [
    { name: 'Rajesh Kumar', company: 'Rajesh Enterprises', email: 'rajesh@enterprise.com', phone: '9876543210', gst: '29ABCDE1234F1Z5', outstanding: 45000 },
    { name: 'Priya Sharma', company: 'Sharma Trading Co.', email: 'priya@sharmatrading.com', phone: '9876543211', gst: '29FGHIJ5678K2L6', outstanding: 28000 },
    { name: 'Amit Patel', company: 'Patel Industries', email: 'amit@patelindustries.com', phone: '9876543212', gst: '29MNOPQ9012R3S7', outstanding: 0 },
  ];

  for (const cust of customers) {
    await prisma.customer.create({
      data: { ...cust, companyId: company.id },
    });
  }

  // Create sample products
  const products = [
    { name: 'Wireless Mouse', sku: 'WM-001', category: 'Electronics', hsnCode: '8471', gstPercent: 18, purchasePrice: 350, sellingPrice: 599, stock: 45 },
    { name: 'USB-C Cable', sku: 'UC-002', category: 'Accessories', hsnCode: '8544', gstPercent: 18, purchasePrice: 80, sellingPrice: 199, stock: 120 },
    { name: 'Laptop Stand', sku: 'LS-003', category: 'Furniture', hsnCode: '9403', gstPercent: 18, purchasePrice: 800, sellingPrice: 1499, stock: 25 },
    { name: 'Mechanical Keyboard', sku: 'MK-004', category: 'Electronics', hsnCode: '8471', gstPercent: 18, purchasePrice: 2200, sellingPrice: 3999, stock: 15 },
    { name: 'Monitor Arm', sku: 'MA-005', category: 'Furniture', hsnCode: '9403', gstPercent: 18, purchasePrice: 1500, sellingPrice: 2799, stock: 18 },
  ];

  for (const prod of products) {
    await prisma.product.create({
      data: { ...prod, companyId: company.id },
    });
  }

  // Create invoice settings
  await prisma.invoiceSettings.create({
    data: {
      companyId: company.id,
      prefix: 'INV',
      nextNumber: 1001,
      defaultGst: 18,
      dueDays: 30,
      terms: 'Payment is due within 30 days of invoice date.',
    },
  });

  console.log('✅ Seeding completed!');
  console.log('📧 Admin Login: support@adyapan.com / Admin@123');
  console.log('📧 Staff Login: staff@adyapan.com / Staff@123');
}

main()
  .catch((e) => {
    console.error('Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
