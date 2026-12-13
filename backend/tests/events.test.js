const request = require("supertest");
const { app } = require("../src/app");

describe("GET /api/events", () => {
  test("returns an empty list when there are no events", async () => {
    const res = await request(app).get("/api/events");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });
});
