const request = require("supertest");
const { app } = require("../src/app");

describe("POST /api/auth/login", () => {
  test("logs in a registered user", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "asha@example.com", password: "s3cret-pass" });

    expect(res.status).toBe(200);
  });

  test("rejects a wrong password", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "asha@example.com", password: "wrong-pass" });

    expect(res.status).toBe(401);
  });

  test.each(["email", "password"])("rejects a missing %s", async (field) => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    const body = { email: "asha@example.com", password: "s3cret-pass" };
    delete body[field];

    const res = await request(app).post("/api/auth/login").send(body);

    expect(res.status).toBe(400);
  });

  test("returns a jwt token", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "asha@example.com", password: "s3cret-pass" });

    // jwt shape: header.payload.signature, each base64url
    expect(res.body.token).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/);
  });

  test("returns the user's name for the greeting", async () => {
    await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "asha@example.com", password: "s3cret-pass" });

    expect(res.body.name).toBe("Asha Rao");
  });
});
