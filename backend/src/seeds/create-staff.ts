/**
 * Creates (or resets) the staff user with a bcryptjs-hashed password.
 * Run with: npx tsx src/seeds/create-staff.ts
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🔧 Setting up staff user...');

  // Get first company
  const company = await prisma.company.findFirst();
  if (!company) {
    console.error('❌ No company found. Please register an admin account first via the UI or run the main seed.');
    process.exit(1);
  }

  const email    = 'staff@adyapan.com';
  const password = 'Staff@123';
  const hash     = await bcrypt.hash(password, 12);

  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    // Update password hash to bcrypt (in case it was argon2 before)
    await prisma.user.update({
      where: { email },
      data: { password: hash, role: 'EMPLOYEE' },
    });
    console.log('✅ Staff user password updated to bcrypt!');
  } else {
    await prisma.user.create({
      data: {
        name: 'Staff User',
        email,
        password: hash,
        phone: '9876543211',
        role: 'EMPLOYEE',
        companyId: company.id,
        isActive: true,
      },
    });
    console.log('✅ Staff user created!');
  }

  console.log('');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📧  Email   : staff@adyapan.com');
  console.log('🔑  Password: Staff@123');
  console.log('🔖  Role    : EMPLOYEE');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Login at: http://localhost:3000/staff/login');
}

main()
  .catch((e) => { console.error('Failed:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
