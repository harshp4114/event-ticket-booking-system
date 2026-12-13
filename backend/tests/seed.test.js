const bcrypt = require("bcrypt");
const { prisma } = require("../src/db");
const { AdminSeed } = require("../prisma/seed");

const env = { ADMIN_NAME: "Site Admin", ADMIN_EMAIL: "Admin@Example.com", ADMIN_PASSWORD: "s3cret-admin" };

describe("AdminSeed", () => {
  test("creates an admin with a hashed password and lowercase email", async () => {
    await new AdminSeed(prisma, env).run();

    const admin = await prisma.user.findUnique({ where: { email: "admin@example.com" } });
    expect(admin).toMatchObject({ name: "Site Admin", role: "admin" });
    expect(await bcrypt.compare("s3cret-admin", admin.password)).toBe(true);
  });

  test("is safe to run twice, updating the same account", async () => {
    await new AdminSeed(prisma, env).run();
    await new AdminSeed(prisma, { ...env, ADMIN_PASSWORD: "new-pass" }).run();

    expect(await prisma.user.count()).toBe(1);
    const admin = await prisma.user.findUnique({ where: { email: "admin@example.com" } });
    expect(await bcrypt.compare("new-pass", admin.password)).toBe(true);
  });

  test("makes an existing user an admin", async () => {
    await prisma.user.create({ data: { name: "Site Admin", email: "admin@example.com", password: "x" } });

    await new AdminSeed(prisma, env).run();

    expect((await prisma.user.findUnique({ where: { email: "admin@example.com" } })).role).toBe("admin");
  });

  test.each(["ADMIN_NAME", "ADMIN_EMAIL", "ADMIN_PASSWORD"])("refuses to run without %s", async (key) => {
    await expect(new AdminSeed(prisma, { ...env, [key]: "" }).run()).rejects.toThrow(key);
    expect(await prisma.user.count()).toBe(0);
  });

  test("refuses a badly formatted email", async () => {
    await expect(new AdminSeed(prisma, { ...env, ADMIN_EMAIL: "not-an-email" }).run()).rejects.toThrow("ADMIN_EMAIL");
  });
});
