import { PrismaClient } from '@prisma/client';

function getDatabaseUrl() {
  const raw = process.env.DATABASE_URL || '';
  if (!raw) return raw;
  const separator = raw.includes('?') ? '&' : '?';
  let url = raw;
  if (!url.includes('pgbouncer=true')) {
    url += `${separator}pgbouncer=true`;
  }
  if (!url.includes('connection_limit=')) {
    url += '&connection_limit=1';
  }
  return url;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: getDatabaseUrl(),
      },
    },
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
