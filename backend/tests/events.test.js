const jwt = require("jsonwebtoken");
const request = require("supertest");
const { app } = require("../src/app");
const { prisma } = require("../src/db");

// register and log in through the api; role set in db since register can't make admins
async function tokenFor(role) {
  const email = `${role}@example.com`;
  await request(app).post("/api/auth/register").send({ name: role, email, password: "s3cret-pass" });
  await prisma.user.update({ where: { email }, data: { role } });
  const res = await request(app).post("/api/auth/login").send({ email, password: "s3cret-pass" });
  return res.body.token;
}

// signed with test secret, no login, so this file stays under the login rate limit
const userAuth = () => `Bearer ${jwt.sign({ sub: "1", role: "user" }, process.env.JWT_SECRET)}`;
const adminAuth = () => `Bearer ${jwt.sign({ sub: "1", role: "admin" }, process.env.JWT_SECRET)}`;

describe("GET /api/events", () => {
  test("returns an empty list when there are no events", async () => {
    const res = await request(app).get("/api/events").set("Authorization", userAuth());

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  test("leaves out events whose date has passed", async () => {
    const day = 24 * 60 * 60 * 1000;
    await prisma.event.createMany({
      data: [
        { name: "Last Night", venue: "Blue Frog, Mumbai", date: new Date(Date.now() - day), price: 499, totalSeats: 200 },
        { name: "Next Month", venue: "Blue Frog, Mumbai", date: new Date(Date.now() + 30 * day), price: 499, totalSeats: 200 },
      ],
    });

    const res = await request(app).get("/api/events").set("Authorization", userAuth());

    expect(res.body.map((event) => event.name)).toEqual(["Next Month"]);
  });

  test("returns saved events", async () => {
    await prisma.event.create({
      data: {
        name: "Indie Night",
        venue: "Blue Frog, Mumbai",
        date: new Date("2099-01-20T19:00:00.000Z"),
        price: 499,
        totalSeats: 200,
      },
    });

    const res = await request(app).get("/api/events").set("Authorization", userAuth());

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({
      name: "Indie Night",
      venue: "Blue Frog, Mumbai",
      date: "2099-01-20T19:00:00.000Z",
      price: 499,
      totalSeats: 200,
    });
  });
});

describe("POST /api/events", () => {
  const indieNight = {
    name: "Indie Night",
    venue: "Blue Frog, Mumbai",
    date: "2099-01-20T19:00:00.000Z",
    price: 499,
    totalSeats: 200,
  };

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

describe("GET /api/events/search", () => {
  beforeEach(() =>
    prisma.event.createMany({
      data: [
        { name: "Indie Night", venue: "Blue Frog, Mumbai", date: new Date("2099-01-20T19:00:00.000Z"), price: 499, totalSeats: 200 },
        { name: "Jazz Evening", venue: "Blue Frog, Mumbai", date: new Date("2099-02-10T19:00:00.000Z"), price: 799, totalSeats: 150 },
        { name: "Indie Fest", venue: "Hard Rock Cafe, Pune", date: new Date("2099-03-05T17:00:00.000Z"), price: 999, totalSeats: 500 },
      ],
    }),
  );

  const namesFor = async (query) => {
    const res = await request(app).get("/api/events/search").query(query).set("Authorization", userAuth());
    expect(res.status).toBe(200);
    return res.body.map((event) => event.name);
  };

  test("filters by part of the name, ignoring case", async () => {
    expect(await namesFor({ name: "indie" })).toEqual(["Indie Night", "Indie Fest"]);
  });

  test("filters by part of the venue, ignoring case", async () => {
    expect(await namesFor({ venue: "blue frog" })).toEqual(["Indie Night", "Jazz Evening"]);
  });

  test("filters by a date range", async () => {
    expect(await namesFor({ from: "2099-02-01", to: "2099-02-28" })).toEqual(["Jazz Evening"]);
  });

  test("includes events later on the to date", async () => {
    // Jazz Evening is 2099-02-10 at 19:00
    expect(await namesFor({ from: "2099-02-01", to: "2099-02-10" })).toEqual(["Jazz Evening"]);
  });

  test("combines filters", async () => {
    expect(await namesFor({ name: "indie", venue: "mumbai" })).toEqual(["Indie Night"]);
  });
});

describe("PATCH /api/events/:id", () => {
  const saveEvent = () =>
    prisma.event.create({
      data: { name: "Indie Night", venue: "Blue Frog, Mumbai", date: new Date("2099-01-20T19:00:00.000Z"), price: 499, totalSeats: 200 },
    });

  test("updates only the fields sent, as an admin", async () => {
    const event = await saveEvent();
    const token = await tokenFor("admin");

    const res = await request(app).patch(`/api/events/${event.id}`).set("Authorization", `Bearer ${token}`).send({ price: 599 });

    expect(res.status).toBe(200);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).toMatchObject({ name: "Indie Night", price: 599 });
  });

  test("rejects updating without a token", async () => {
    const event = await saveEvent();

    const res = await request(app).patch(`/api/events/${event.id}`).send({ price: 599 });

    expect(res.status).toBe(401);
    expect((await prisma.event.findUnique({ where: { id: event.id } })).price).toBe(499);
  });

  test("rejects updating as a user who is not an admin", async () => {
    const event = await saveEvent();
    const token = await tokenFor("user");

    const res = await request(app).patch(`/api/events/${event.id}`).set("Authorization", `Bearer ${token}`).send({ price: 599 });

    expect(res.status).toBe(403);
    expect((await prisma.event.findUnique({ where: { id: event.id } })).price).toBe(499);
  });
});

describe("DELETE /api/events/:id", () => {
  const saveEvent = () =>
    prisma.event.create({
      data: { name: "Indie Night", venue: "Blue Frog, Mumbai", date: new Date("2099-01-20T19:00:00.000Z"), price: 499, totalSeats: 200 },
    });

  test("soft-deletes an event, as an admin", async () => {
    const event = await saveEvent();
    const token = await tokenFor("admin");

    const res = await request(app).delete(`/api/events/${event.id}`).set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
    // row kept, marked deleted
    expect((await prisma.event.findUnique({ where: { id: event.id } })).deletedAt).not.toBeNull();
  });

  test("hides a deleted event from list, search and single event", async () => {
    const event = await saveEvent();
    await request(app).delete(`/api/events/${event.id}`).set("Authorization", adminAuth());

    const list = await request(app).get("/api/events").set("Authorization", userAuth());
    const search = await request(app).get("/api/events/search").query({ name: "indie" }).set("Authorization", userAuth());
    const single = await request(app).get(`/api/events/${event.id}`).set("Authorization", userAuth());

    expect(list.body).toEqual([]);
    expect(search.body).toEqual([]);
    expect(single.status).toBe(404);
  });

  test("rejects deleting without a token", async () => {
    const event = await saveEvent();

    const res = await request(app).delete(`/api/events/${event.id}`);

    expect(res.status).toBe(401);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).not.toBeNull();
  });

  test("rejects deleting as a user who is not an admin", async () => {
    const event = await saveEvent();
    const token = await tokenFor("user");

    const res = await request(app).delete(`/api/events/${event.id}`).set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(await prisma.event.findUnique({ where: { id: event.id } })).not.toBeNull();
  });

  test("deletes an event that has bookings, and shows them as event cancelled", async () => {
    const event = await saveEvent();
    const user = await prisma.user.create({ data: { name: "Asha Rao", email: "asha@example.com", password: "x" } });
    const booking = await prisma.booking.create({ data: { userId: user.id, eventId: event.id, ticketCount: 2, totalPrice: 998 } });

    const res = await request(app).delete(`/api/events/${event.id}`).set("Authorization", adminAuth());

    expect(res.status).toBe(204);
    const ashaAuth = `Bearer ${jwt.sign({ sub: String(user.id), role: "user" }, process.env.JWT_SECRET)}`;
    const mine = await request(app).get("/api/bookings/me").set("Authorization", ashaAuth);
    expect(mine.body).toEqual([expect.objectContaining({ id: booking.id, ticketCount: 2, status: "event_cancelled" })]);
  });
});

describe("GET /api/events/:id", () => {
  test("returns one event", async () => {
    const event = await prisma.event.create({
      data: { name: "Indie Night", venue: "Blue Frog, Mumbai", date: new Date("2099-01-20T19:00:00.000Z"), price: 499, totalSeats: 200 },
    });

    const res = await request(app).get(`/api/events/${event.id}`).set("Authorization", userAuth());

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      id: event.id,
      name: "Indie Night",
      venue: "Blue Frog, Mumbai",
      date: "2099-01-20T19:00:00.000Z",
      price: 499,
      totalSeats: 200,
    });
  });

  test("answers 404 for an event that does not exist", async () => {
    const res = await request(app).get("/api/events/999999").set("Authorization", userAuth());

    expect(res.status).toBe(404);
    // json error, not express's default not-found page
    expect(res.body).toEqual({ error: "Event not found" });
  });
});

describe("event reads need a login", () => {
  test.each(["/api/events", "/api/events/search", "/api/events/1"])("GET %s without a token answers 401", async (path) => {
    const res = await request(app).get(path);

    expect(res.status).toBe(401);
  });
});

describe("PUT /api/events/:id/add-seats", () => {
  const saveEvent = () =>
    prisma.event.create({
      data: { name: "Indie Night", venue: "Blue Frog, Mumbai", date: new Date("2099-01-20T19:00:00.000Z"), price: 499, totalSeats: 200 },
    });
  const seatsOf = async (event) => (await prisma.event.findUnique({ where: { id: event.id } })).totalSeats;

  test("adds seats to an event, as an admin", async () => {
    const event = await saveEvent();

    const res = await request(app).put(`/api/events/${event.id}/add-seats`).set("Authorization", adminAuth()).send({ seats: 50 });

    expect(res.status).toBe(200);
    expect(await seatsOf(event)).toBe(250);
  });

  test("rejects adding seats without a token", async () => {
    const event = await saveEvent();

    const res = await request(app).put(`/api/events/${event.id}/add-seats`).send({ seats: 50 });

    expect(res.status).toBe(401);
    expect(await seatsOf(event)).toBe(200);
  });

  test("rejects adding seats as a user who is not an admin", async () => {
    const event = await saveEvent();

    const res = await request(app).put(`/api/events/${event.id}/add-seats`).set("Authorization", userAuth()).send({ seats: 50 });

    expect(res.status).toBe(403);
    expect(await seatsOf(event)).toBe(200);
  });
});

describe("seats left on events", () => {
  test("list, search and single event show seats left, counting only confirmed bookings", async () => {
    const event = await prisma.event.create({
      data: { name: "Indie Night", venue: "Blue Frog, Mumbai", date: new Date("2099-01-20T19:00:00.000Z"), price: 499, totalSeats: 200 },
    });
    const user = await prisma.user.create({ data: { name: "Asha Rao", email: "asha@example.com", password: "x" } });
    await prisma.booking.create({ data: { userId: user.id, eventId: event.id, ticketCount: 50, totalPrice: 24950 } });
    await prisma.booking.create({ data: { userId: user.id, eventId: event.id, ticketCount: 20, totalPrice: 9980, status: "cancelled" } });

    const list = await request(app).get("/api/events").set("Authorization", userAuth());
    const search = await request(app).get("/api/events/search").query({ name: "indie" }).set("Authorization", userAuth());
    const single = await request(app).get(`/api/events/${event.id}`).set("Authorization", userAuth());

    expect(list.body[0].seatsLeft).toBe(150);
    expect(search.body[0].seatsLeft).toBe(150);
    expect(single.body.seatsLeft).toBe(150);
  });
});
