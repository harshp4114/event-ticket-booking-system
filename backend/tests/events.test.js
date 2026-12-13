const request = require("supertest");
const { app } = require("../src/app");
const { prisma } = require("../src/db");

describe("GET /api/events", () => {
  test("returns an empty list when there are no events", async () => {
    const res = await request(app).get("/api/events");

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("returns saved events", async () => {
    await prisma.event.create({
      data: {
        name: "Indie Night",
        venue: "Blue Frog, Mumbai",
        date: new Date("2027-01-20T19:00:00.000Z"),
        price: 499,
        totalSeats: 200,
      },
    });

    const res = await request(app).get("/api/events");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({
      name: "Indie Night",
      venue: "Blue Frog, Mumbai",
      date: "2027-01-20T19:00:00.000Z",
      price: 499,
      totalSeats: 200,
    });
  });
});

describe("POST /api/events", () => {
  test("adds an event", async () => {
    const res = await request(app).post("/api/events").send({
      name: "Indie Night",
      venue: "Blue Frog, Mumbai",
      date: "2027-01-20T19:00:00.000Z",
      price: 499,
      totalSeats: 200,
    });

    expect(res.status).toBe(201);
  });
});
