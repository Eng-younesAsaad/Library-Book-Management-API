import { PrismaClient } from '@prisma/client';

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
  console.log('🌱 Seeding PostgreSQL database with initial books...');

  const existingCount = await prisma.book.count();
  if (existingCount > 0) {
    console.log(
      `ℹ️ Database already contains ${existingCount} book(s). Skipping duplicate seed.`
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
