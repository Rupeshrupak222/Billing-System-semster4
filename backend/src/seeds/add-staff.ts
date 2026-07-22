import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Adding staff user...');

  // Get the first company
  const company = await prisma.company.findFirst();

  if (!company) {
    console.error('No company found! Please run the main seed first: npm run db:seed');
    process.exit(1);
  }

  // Check if staff already exists
  const existing = await prisma.user.findUnique({
    where: { email: 'staff@adyapan.com' },
  });

  if (existing) {
    console.log('Staff user already exists!');
    console.log('📧 Staff Login: staff@adyapan.com / Staff@123');
    return;
  }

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

  console.log('✅ Staff user created!');
  console.log('📧 Staff Login: staff@adyapan.com / Staff@123');
}

main()
  .catch((e) => {
    console.error('Failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
