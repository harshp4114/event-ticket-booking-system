const { prisma } = require("../src/db");

class TestDb {
  /** Empties every app table in test db. */
  async clear() {
    // guard: never wipe dev db by mistake
    if (!process.env.DATABASE_URL?.includes("_test")) throw new Error("DATABASE_URL is not a test db");
    const rows = await prisma.$queryRaw`
      SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> '_prisma_migrations'`;
    if (!rows.length) return;
    const tables = rows.map((r) => `"${r.tablename}"`).join(", ");
    await prisma.$executeRawUnsafe(`TRUNCATE ${tables} RESTART IDENTITY CASCADE`);
  }
}

const testDb = new TestDb();

beforeEach(() => testDb.clear());
afterAll(() => prisma.$disconnect());
