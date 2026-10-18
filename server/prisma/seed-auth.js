const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding roles and initial Admin/Teacher accounts...');

  // 1. Create ADMIN and TEACHER roles
  const adminRole = await prisma.role.upsert({
    where: { role_name: 'ADMIN' },
    update: {},
    create: {
      role_name: 'ADMIN',
      role_description: 'School Principal / Relief Administrator'
    }
  });

  const teacherRole = await prisma.role.upsert({
    where: { role_name: 'TEACHER' },
    update: {},
    create: {
      role_name: 'TEACHER',
      role_description: 'Academic Teaching Staff'
    }
  });

  // 2. Hash passwords with 10 salt rounds (SRSL-27 / NFR-03)
  const adminPasswordHash = await bcrypt.hash('SecureRelief2025#', 10);
  const teacherPasswordHash = await bcrypt.hash('Teacher2026#', 10);

  // 3. Create School Admin (Matches Login UI 168745.png & Dashboard 168731.png)
  await prisma.user.upsert({
    where: { email: 'admin@hemamalimahavidyalaya.sch.lk' },
    update: { password_hash: adminPasswordHash },
    create: {
      full_name: 'Mr. K. M. Bandara',
      email: 'admin@hemamalimahavidyalaya.sch.lk',
      password_hash: adminPasswordHash,
      grades_taught: [],
      role_id: adminRole.role_id
    }
  });

  // 4. Create Lead Teacher Ms. N. Silva (Matches Teacher UI 168755.png & 168765.png)
  await prisma.user.upsert({
    where: { email: 'n.silva@colombonat.lk' },
    update: { password_hash: teacherPasswordHash },
    create: {
      full_name: 'Ms. N. Silva',
      email: 'n.silva@colombonat.lk',
      password_hash: teacherPasswordHash,
      grades_taught: ['9', '10', '11'],
      role_id: teacherRole.role_id
    }
  });

  console.log('✅ Seeded Admin (admin@hemamalimahavidyalaya.sch.lk / SecureRelief2025#)');
  console.log('✅ Seeded Teacher (n.silva@colombonat.lk / Teacher2026#)');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });