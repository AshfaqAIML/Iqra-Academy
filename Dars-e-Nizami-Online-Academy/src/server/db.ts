import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

/**
 * Prisma client singleton (Prisma 7 + PostgreSQL driver adapter).
 * The adapter reads DATABASE_URL at construction; in tests the caller can
 * inject a disposable test database URL.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function createPrismaClient(connectionString: string): PrismaClient {
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  createPrismaClient(
    process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy",
  );

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
