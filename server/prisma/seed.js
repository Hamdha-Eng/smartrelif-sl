require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const SUBJECTS = [
  { name: 'Mathematics', group: 'Core' },
  { name: 'Science', group: 'Core' },
  { name: 'English', group: 'Languages' },
  { name: 'Sinhala', group: 'Languages' },
  { name: 'Tamil', group: 'Languages' },
  { name: 'Buddhism', group: 'Religion' },
  { name: 'History', group: 'Humanities' },
  { name: 'Geography', group: 'Humanities' },
  { name: 'Civic Education', group: 'Humanities' },
  { name: 'ICT', group: 'Technology' },
  { name: 'Commerce', group: 'Commerce' },
  { name: 'Health & PE', group: 'Aesthetics & Health' },
  { name: 'Art', group: 'Aesthetics & Health' },
  { name: 'Eastern Music', group: 'Aesthetics & Health' },
  { name: 'Dancing', group: 'Aesthetics & Health' },
  { name: 'Drama & Theatre', group: 'Aesthetics & Health' },
  { name: 'Agriculture', group: 'Practical' },
  { name: 'Home Economics', group: 'Practical' },
  { name: 'Combined Maths', group: 'A/L Science' },
  { name: 'Physics', group: 'A/L Science' },
  { name: 'Chemistry', group: 'A/L Science' },
  { name: 'Biology', group: 'A/L Science' },
  { name: 'Accounting', group: 'A/L Commerce' },
  { name: 'Economics', group: 'A/L Commerce' }
];

const TEACHER_NAMES = [
  'Ms. N. Silva', 'Mr. W. K. Perera', 'Mrs. K. L. Fernando', 'Mr. R. M. Jayawardena',
  'Ms. D. S. Gunasekara', 'Mr. A. B. Wijesinghe', 'Mrs. P. T. Senanayake', 'Mr. H. G. Ranasinghe',
  'Ms. S. M. Rathnayake', 'Mr. C. D. Wickramasinghe', 'Mrs. M. N. Rajapaksa', 'Mr. K. P. Dissanayake',
  'Ms. T. R. Karunaratne', 'Mr. N. V. Herath', 'Mrs. L. K. Ekanayake', 'Mr. G. S. Samarasinghe',
  'Ms. R. P. Mendis', 'Mr. B. M. De Alwis', 'Mrs. J. A. Cooray', 'Mr. S. K. Peiris',
  'Ms. H. M. Abeysekera', 'Mr. D. R. Liyanage', 'Mrs. W. P. Amarasinghe', 'Mr. P. K. Gunawardena',
  'Ms. U. S. Pathirana', 'Mr. M. T. Weerasinghe', 'Mrs. A. N. Jayasuriya', 'Mr. V. R. Bandara',
  'Ms. E. K. Fonseka', 'Mr. T. M. Gamage', 'Mrs. N. S. Rodrigo', 'Mr. L. P. Nanayakkara',
  'Ms. C. H. Madhushani', 'Mr. K. A. Pushpakumara', 'Mrs. S. R. Premaratne', 'Mr. R. S. Alwis',
  'Ms. P. M. Wijeratne', 'Mr. J. K. Seneviratne', 'Mrs. D. M. Kulatunga', 'Mr. H. P. Jayasinghe',
  'Ms. G. N. Kumari', 'Mr. W. M. Nishantha', 'Mrs. R. A. Chandrika', 'Mr. S. P. Lakmal',
  'Ms. K. D. Dilhani'
];

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

async function main() {
  console.log('🌱 Starting SRSL-97 synthetic seed (45 teachers, 24 subjects, 18 classes)...');

  // 1. Roles
  const adminRole = await prisma.role.upsert({
    where: { role_name: 'ADMIN' },
    update: {},
    create: { role_name: 'ADMIN', role_description: 'School Principal / Relief Administrator' }
  });

  const teacherRole = await prisma.role.upsert({
    where: { role_name: 'TEACHER' },
    update: {},
    create: { role_name: 'TEACHER', role_description: 'Academic Teaching Staff' }
  });

  // 2. Admin Account (Reads from .env if set, otherwise uses demo default)
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@hemamalimahavidyalaya.sch.lk';
  const adminPass = process.env.ADMIN_PASSWORD || 'SecureRelief2025#';
  const adminName = process.env.ADMIN_NAME || 'Mr. K. M. Bandara';

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      full_name: adminName,
      email: adminEmail,
      password_hash: await bcrypt.hash(adminPass, 10),
      grades_taught: [],
      role_id: adminRole.role_id
    }
  });

  // 3. Seed 24 Subjects
  const createdSubjects = [];
  for (const subj of SUBJECTS) {
    const s = await prisma.subject.upsert({
      where: { subject_name: subj.name },
      update: {},
      create: { subject_name: subj.name, subject_group: subj.group }
    });
    createdSubjects.push(s);
  }

  // 4. Seed 18 Classes (Grades 6–11, Sections A, B, C)
  const existingClasses = await prisma.class.findMany();
  let createdClasses = existingClasses;
  if (existingClasses.length === 0) {
    for (let grade = 6; grade <= 11; grade++) {
      for (const section of ['A', 'B', 'C']) {
        const cls = await prisma.class.create({ data: { grade, section } });
        createdClasses.push(cls);
      }
    }
  }

  // 5. Seed 45 Teachers (hashed with 10 salt rounds)
  const defaultTeacherHash = await bcrypt.hash('Teacher2026#', 10);
  const createdTeachers = [];

  for (let i = 0; i < TEACHER_NAMES.length; i++) {
    const name = TEACHER_NAMES[i];
    const email = i === 0
      ? 'n.silva@colombonat.lk'
      : `teacher${i + 1}@hemamalimahavidyalaya.sch.lk`;

    const primarySubj = createdSubjects[i % createdSubjects.length];
    const secondarySubj = createdSubjects[(i + 5) % createdSubjects.length];
    const grades = i % 2 === 0 ? ['6', '7', '8'] : ['9', '10', '11'];

    const teacher = await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        full_name: name,
        email,
        password_hash: defaultTeacherHash,
        grades_taught: grades,
        role_id: teacherRole.role_id,
        subjects: {
          connect: [{ subject_id: primarySubj.subject_id }, { subject_id: secondarySubj.subject_id }]
        }
      },
      include: { subjects: true }
    });
    createdTeachers.push(teacher);
  }

  // 6. Seed Conflict-Free 8-Period Weekly Timetable (Only if empty)
  const existingTimetableCount = await prisma.timetable.count();
  if (existingTimetableCount === 0) {
    const timetableRows = [];
    for (let dIdx = 0; dIdx < DAYS.length; dIdx++) {
      const day = DAYS[dIdx];
      for (let period = 1; period <= 8; period++) {
        // Assign 18 distinct teachers to the 18 classes for this (day, period) slot
        const offset = (dIdx * 8 + period) % createdTeachers.length;
        for (let cIdx = 0; cIdx < createdClasses.length; cIdx++) {
          const teacher = createdTeachers[(offset + cIdx) % createdTeachers.length];
          const subject = teacher.subjects[0] || createdSubjects[cIdx % createdSubjects.length];
          timetableRows.push({
            day_of_week: day,
            period,
            user_id: teacher.user_id,
            subject_id: subject.subject_id,
            class_id: createdClasses[cIdx].class_id
          });
        }
      }
    }
    await prisma.timetable.createMany({ data: timetableRows });
    console.log(`✅ Seeded ${timetableRows.length} timetable entries (18 classes × 5 days × 8 periods).`);
  }

  // 7. Seed Sample Special Duties for Heuristic Testing (+10% Duty Conflict check)
  const existingDuties = await prisma.specialDuty.count();
  if (existingDuties === 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    await prisma.specialDuty.createMany({
      data: [
        { date: today, period: 2, description: 'Prefect Guild Supervision', user_id: createdTeachers[2].user_id },
        { date: today, period: 4, description: 'Science Lab Inventory Audit', user_id: createdTeachers[5].user_id },
        { date: today, period: 6, description: 'Sports Meet Practice Duty', user_id: createdTeachers[8].user_id }
      ]
    });
  }

  console.log(`✅ SRSL-97 Complete: ${createdTeachers.length} Teachers, ${createdSubjects.length} Subjects, ${createdClasses.length} Classes ready.`);
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });