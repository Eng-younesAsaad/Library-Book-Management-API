import bcrypt from 'bcryptjs';
import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

const initialBooks = [
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    genre: 'Software Engineering',
    available: true,
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'Andrew Hunt & David Thomas',
    genre: 'Software Engineering',
    available: true,
  },
  {
    title: 'Designing Data-Intensive Applications',
    author: 'Martin Kleppmann',
    genre: 'Distributed Systems',
    available: false,
  },
  {
    title: 'Refactoring',
    author: 'Martin Fowler',
    genre: 'Software Architecture',
    available: true,
  },
];

async function main(): Promise<void> {
  console.log('🌱 Seeding PostgreSQL database with default users and initial books...');

  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);
  const userPasswordHash = await bcrypt.hash('User123!', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@library.com' },
    update: {
      name: 'Library Admin',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
    create: {
      name: 'Library Admin',
      email: 'admin@library.com',
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  const user = await prisma.user.upsert({
    where: { email: 'user@library.com' },
    update: {
      name: 'Library Member',
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
    create: {
      name: 'Library Member',
      email: 'user@library.com',
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
  });

  console.log(`✅ Upserted ADMIN user: ${admin.email} (role: ${admin.role})`);
  console.log(`✅ Upserted USER account: ${user.email} (role: ${user.role})`);

  const existingBookCount = await prisma.book.count();
  if (existingBookCount > 0) {
    console.log(
      `ℹ️ Database already contains ${existingBookCount} book(s). Skipping duplicate book seed.`
    );
    return;
  }

  for (const book of initialBooks) {
    await prisma.book.create({
      data: book,
    });
  }

  console.log(`✅ Successfully seeded ${initialBooks.length} books.`);
}

main()
  .catch((error: unknown) => {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
