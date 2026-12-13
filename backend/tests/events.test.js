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
  const indieNight = {
    name: "Indie Night",
    venue: "Blue Frog, Mumbai",
    date: "2027-01-20T19:00:00.000Z",
    price: 499,
    totalSeats: 200,
  };

  // register and log in through the api; role set in db since register can't make admins
  async function tokenFor(role) {
    const email = `${role}@example.com`;
    await request(app).post("/api/auth/register").send({ name: role, email, password: "s3cret-pass" });
    await prisma.user.update({ where: { email }, data: { role } });
    const res = await request(app).post("/api/auth/login").send({ email, password: "s3cret-pass" });
    return res.body.token;
  }

  test("adds an event", async () => {
    const token = await tokenFor("admin");

    const res = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send(indieNight);

    expect(res.status).toBe(201);
  });

  test("rejects adding an event without a token", async () => {
    const res = await request(app).post("/api/events").send(indieNight);

    expect(res.status).toBe(401);
    expect(await prisma.event.count()).toBe(0);
  });

  test("rejects adding an event as a user who is not an admin", async () => {
    const token = await tokenFor("user");

    const res = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send(indieNight);

    expect(res.status).toBe(403);
    expect(await prisma.event.count()).toBe(0);
  });

  test.each(["name", "venue", "date", "price", "totalSeats"])("rejects a missing %s", async (field) => {
    const token = await tokenFor("admin");
    const body = { ...indieNight };
    delete body[field];

    const res = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send(body);

    expect(res.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });

  test.each([
    ["date", "not-a-date"],
    ["price", -1],
    ["price", 4.99],
    ["price", "499"],
    ["totalSeats", 0],
    ["totalSeats", -5],
    ["totalSeats", 2.5],
    ["name", 42],
    ["venue", "   "],
  ])("rejects an invalid %s: %p", async (field, value) => {
    const token = await tokenFor("admin");
    const body = { ...indieNight, [field]: value };

    const res = await request(app).post("/api/events").set("Authorization", `Bearer ${token}`).send(body);

    expect(res.status).toBe(400);
    expect(await prisma.event.count()).toBe(0);
  });
});
