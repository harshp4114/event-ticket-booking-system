const request = require("supertest");
const { app } = require("../src/app");
const { prisma } = require("../src/db");

// real user through register and login, so booking can point at an actual account
async function userToken() {
  const creds = { email: "asha@example.com", password: "s3cret-pass" };
  await request(app).post("/api/auth/register").send({ name: "Asha Rao", ...creds });
  const res = await request(app).post("/api/auth/login").send(creds);
  return res.body.token;
}

const saveEvent = () =>
  prisma.event.create({
    data: { name: "Indie Night", venue: "Blue Frog, Mumbai", date: new Date("2027-01-20T19:00:00.000Z"), price: 499, totalSeats: 200 },
  });

describe("POST /api/events/:id/book", () => {
  test("books tickets for a logged-in user", async () => {
    const event = await saveEvent();
    const token = await userToken();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ quantity: 2 });

    expect(res.status).toBe(201);
  });

  test("rejects booking without a token", async () => {
    const event = await saveEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ quantity: 2 });

    expect(res.status).toBe(401);
  });

  test("rejects booking more tickets than the event has seats", async () => {
    const event = await saveEvent();
    const token = await userToken();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ quantity: 201 });

    expect(res.status).toBe(409);
    expect(await prisma.booking.count()).toBe(0);
  });

  test("rejects booking more tickets than are left after earlier bookings", async () => {
    const event = await saveEvent();
    const token = await userToken();
    const book = (quantity) =>
      request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${token}`).send({ quantity });

    expect((await book(150)).status).toBe(201);
    const res = await book(51);

    expect(res.status).toBe(409);
    const booked = await prisma.booking.aggregate({ where: { eventId: event.id }, _sum: { quantity: true } });
    expect(booked._sum.quantity).toBe(150);
  });
});

describe("GET /api/bookings/me", () => {
  test("returns only the logged-in user's bookings, with the event", async () => {
    const event = await saveEvent();
    const token = await userToken();
    await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${token}`).send({ quantity: 2 });

    // someone else's booking, which must not show up
    const other = await prisma.user.create({ data: { name: "Ravi", email: "ravi@example.com", password: "x" } });
    await prisma.booking.create({ data: { userId: other.id, eventId: event.id, quantity: 5 } });

    const res = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ eventId: event.id, quantity: 2, event: { name: "Indie Night" } });
  });

  test("rejects listing bookings without a token", async () => {
    const res = await request(app).get("/api/bookings/me");

    expect(res.status).toBe(401);
  });
});
