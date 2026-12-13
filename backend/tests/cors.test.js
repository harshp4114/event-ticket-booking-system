const request = require("supertest");
const { app } = require("../src/app");

// .env.test sets no CORS_ORIGINS, so the built-in list applies: local dev and the hosted frontend
describe("CORS", () => {
  test("lets the local frontend read responses", async () => {
    const res = await request(app).get("/health").set("Origin", "http://localhost:5173");

    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
  });

  test("answers the browser's preflight for a login request", async () => {
    const res = await request(app)
      .options("/api/auth/login")
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", "POST")
      .set("Access-Control-Request-Headers", "content-type,authorization");

    expect(res.status).toBe(204);
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    expect(res.headers["access-control-allow-headers"]).toMatch(/authorization/i);
    expect(res.headers["access-control-allow-methods"]).toMatch(/DELETE/);
  });

  test("lets the hosted frontend on Render call the api", async () => {
    const res = await request(app)
      .options("/api/auth/login")
      .set("Origin", "https://event-ticket-booking-system-1-ydna.onrender.com")
      .set("Access-Control-Request-Method", "POST");

    expect(res.headers["access-control-allow-origin"]).toBe("https://event-ticket-booking-system-1-ydna.onrender.com");
  });

  test("gives other sites no access", async () => {
    const res = await request(app).get("/health").set("Origin", "https://evil.example");

    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
