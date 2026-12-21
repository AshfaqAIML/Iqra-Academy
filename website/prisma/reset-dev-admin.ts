import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { hash } from "@node-rs/argon2";

/**
 * Dev-only fixture: (re)set the password of the seeded dev super-admin
 * `dev-admin@dars-e-nizami.local` so verification scripts can exercise the
 * authenticated admin UI. Never run in production (seed scope,
 * DATABASE_ARCHITECTURE §6.2). Run: npx tsx prisma/reset-dev-admin.ts
 */
const DEV_EMAIL = "dev-admin@dars-e-nizami.local";
const DEV_PASSWORD = process.argv[2] ?? "DevAdmin#2026";

const connectionString =
  process.env.DATABASE_URL ?? "postgresql://z@127.0.0.1:5433/darsacademy";
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

async function main() {
  const passwordHash = await hash(DEV_PASSWORD, { memoryCost: 19456, timeCost: 2, parallelism: 1 });
  const user = await prisma.user.update({
    where: { email: DEV_EMAIL },
    data: { passwordHash, status: "ACTIVE" },
  });
  console.log(`dev super-admin password reset for ${user.email}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
