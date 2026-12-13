const request = require("supertest");
const { app } = require("../src/app");

describe("POST /api/auth/register", () => {
  test("registers a new user", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ name: "Asha Rao", email: "asha@example.com", password: "s3cret-pass" });

    expect(res.status).toBe(201);
  });
});
