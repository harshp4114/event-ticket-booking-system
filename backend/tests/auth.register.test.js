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
});
