const request = require("supertest");
const { app } = require("../src/app");

// own file so jest loads a fresh app, and other login tests don't use up the limit
describe("POST /api/auth/login rate limit", () => {
  test("allows 20 requests in 60 minutes, then answers 429", async () => {
    const login = () =>
      request(app).post("/api/auth/login").send({ email: "nobody@example.com", password: "wrong-pass" });

    for (let i = 0; i < 20; i++) {
      expect((await login()).status).not.toBe(429);
    }

    expect((await login()).status).toBe(429);
  });
});
