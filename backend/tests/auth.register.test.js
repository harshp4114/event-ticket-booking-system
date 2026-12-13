const request = require("supertest");
const { app } = require("../src/app");
const { prisma } = require("../src/db");

describe("POST /api/auth/register", () => {
  test("registers a new user", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    expect(res.status).toBe(201);
  });

  test("saves the user in db", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    const user = await prisma.user.findUnique({ where: { email: "asha@example.com" } });
    expect(user).toMatchObject({ name: "Asha Rao", email: "asha@example.com" });
  });

  test("stores a hashed password, not the plain one", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    const user = await prisma.user.findUnique({ where: { email: "asha@example.com" } });
    expect(user.password).toBeTruthy();
    expect(user.password).not.toContain("s3cret-pass");
  });

  test("gives a new user the user role, not admin", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    const user = await prisma.user.findUnique({ where: { email: "asha@example.com" } });
    expect(user.role).toBe("user");
  });

  test("rejects a badly formatted email", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "not-an-email", password: "s3cret-pass" });

    expect(res.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });

  test("saves email in lowercase so case does not matter", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "Asha@Example.COM", password: "s3cret-pass" });

    const user = await prisma.user.findUnique({ where: { email: "asha@example.com" } });
    expect(user).not.toBeNull();
  });

  test("rejects an email that is already registered, whatever its case", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Another Asha", email: "ASHA@example.com", password: "other-pass" });

    expect(res.status).toBe(409);
    expect(await prisma.user.count()).toBe(1);
  });

  test.each(["name", "email", "password"])("rejects a missing %s", async (field) => {
    const body = { name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" };
    delete body[field];

    const res = await request(app).post("/api/auth/register").send(body);

    expect(res.status).toBe(400);
    expect(await prisma.user.count()).toBe(0);
  });
});
