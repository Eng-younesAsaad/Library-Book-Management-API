import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ['error', 'warn'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

const gracefulShutdown = async (signal: string): Promise<void> => {
  console.log(`\nReceived ${signal}. Disconnecting Prisma Client...`);
  await prisma.$disconnect();
  process.exit(0);
};

process.once('SIGINT', () => {
  void gracefulShutdown('SIGINT');
});

process.once('SIGTERM', () => {
  void gracefulShutdown('SIGTERM');
});
