require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function clean() {
  console.log('🧹 Clearing all synthetic demo data for production handover...');
  await prisma.relief.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.specialDuty.deleteMany();
  await prisma.timetable.deleteMany();
  await prisma.class.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.user.deleteMany({ where: { role: { role_name: 'TEACHER' } } });
  console.log('✅ Database wiped clean. Only Admin account and Roles remain.');
}

clean()
  .catch((e) => console.error(e))
  .finally(async () => await prisma.$disconnect());