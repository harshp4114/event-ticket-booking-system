const jwt = require("jsonwebtoken");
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

// real user row with a signed token, no login, so this file stays under the login rate limit
async function signedInUser() {
  const user = await prisma.user.create({ data: { name: "Meera Iyer", email: "meera@example.com", password: "x" } });
  return `Bearer ${jwt.sign({ sub: String(user.id), role: "user" }, process.env.JWT_SECRET)}`;
}

const saveEvent = () =>
  prisma.event.create({
    data: { name: "Indie Night", venue: "Blue Frog, Mumbai", date: new Date("2099-01-20T19:00:00.000Z"), price: 499, totalSeats: 200 },
  });

describe("POST /api/events/:id/book", () => {
  test("books tickets for a logged-in user", async () => {
    const event = await saveEvent();
    const token = await userToken();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 2 });

    expect(res.status).toBe(201);
  });

  test("stores user, event, tickets, total price, booking time and confirmed status", async () => {
    const event = await saveEvent();
    const token = await userToken();
    const user = await prisma.user.findUnique({ where: { email: "asha@example.com" } });
    const before = new Date();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 2 });

    const after = new Date();
    const saved = await prisma.booking.findUnique({ where: { id: res.body.id } });
    expect(saved).toMatchObject({ userId: user.id, eventId: event.id, ticketCount: 2, totalPrice: 998, status: "confirmed" });
    expect(saved.bookedAt.getTime()).toBeGreaterThanOrEqual(before.getTime());
    expect(saved.bookedAt.getTime()).toBeLessThanOrEqual(after.getTime());

    // total is price at booking time, so a later price change must not touch it
    await prisma.event.update({ where: { id: event.id }, data: { price: 999 } });
    expect((await prisma.booking.findUnique({ where: { id: saved.id } })).totalPrice).toBe(998);
  });

  test("rejects booking without a token", async () => {
    const event = await saveEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ ticketCount: 2 });

    expect(res.status).toBe(401);
  });

  test("refuses to let an admin book tickets", async () => {
    const event = await saveEvent();
    const admin = await prisma.user.create({ data: { name: "Admin", email: "admin@example.com", password: "x", role: "admin" } });
    const adminAuth = `Bearer ${jwt.sign({ sub: String(admin.id), role: "admin" }, process.env.JWT_SECRET)}`;

    const res = await request(app).post(`/api/events/${event.id}/book`).set("Authorization", adminAuth).send({ ticketCount: 2 });

    expect(res.status).toBe(403);
    expect(await prisma.booking.count()).toBe(0);
  });

  test("rejects booking more tickets than the event has seats", async () => {
    const event = await saveEvent();
    const token = await userToken();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 201 });

    expect(res.status).toBe(409);
    expect(await prisma.booking.count()).toBe(0);
  });

  test("rejects booking more tickets than are left after earlier bookings", async () => {
    const event = await saveEvent();
    const token = await userToken();
    const book = (ticketCount) =>
      request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${token}`).send({ ticketCount });

    expect((await book(150)).status).toBe(201);
    const res = await book(51);

    expect(res.status).toBe(409);
    const booked = await prisma.booking.aggregate({ where: { eventId: event.id }, _sum: { ticketCount: true } });
    expect(booked._sum.ticketCount).toBe(150);
  });

  test("answers 404 when booking a deleted event", async () => {
    const event = await saveEvent();
    await prisma.event.update({ where: { id: event.id }, data: { deletedAt: new Date() } });
    const token = await userToken();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 2 });

    expect(res.status).toBe(404);
    expect(await prisma.booking.count()).toBe(0);
  });

  test("refuses to book an event whose date has passed", async () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const event = await prisma.event.create({
      data: { name: "Last Night", venue: "Blue Frog, Mumbai", date: yesterday, price: 499, totalSeats: 200 },
    });
    const token = await userToken();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 2 });

    expect(res.status).toBe(409);
    expect(await prisma.booking.count()).toBe(0);
  });

  test("allows booking exactly the seats that are left", async () => {
    const event = await saveEvent();
    const token = await userToken();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount: 200 });

    expect(res.status).toBe(201);
  });

  test.each([0, -1, 1.5, "2", undefined])("rejects a ticketCount of %p", async (ticketCount) => {
    const event = await saveEvent();
    const token = await userToken();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ ticketCount });

    expect(res.status).toBe(400);
    expect(await prisma.booking.count()).toBe(0);
  });
});

describe("GET /api/bookings/me", () => {
  test("returns only the logged-in user's bookings, with the event", async () => {
    const event = await saveEvent();
    const token = await userToken();
    await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${token}`).send({ ticketCount: 2 });

    // someone else's booking, which must not show up
    const other = await prisma.user.create({ data: { name: "Ravi", email: "ravi@example.com", password: "x" } });
    await prisma.booking.create({ data: { userId: other.id, eventId: event.id, ticketCount: 5, totalPrice: 2495 } });

    const res = await request(app).get("/api/bookings/me").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ eventId: event.id, ticketCount: 2, status: "confirmed", event: { name: "Indie Night" } });
  });

  test("rejects listing bookings without a token", async () => {
    const res = await request(app).get("/api/bookings/me");

    expect(res.status).toBe(401);
  });
});

describe("DELETE /api/bookings/:id", () => {
  const bookAs = async (token, event) =>
    (await request(app).post(`/api/events/${event.id}/book`).set("Authorization", `Bearer ${token}`).send({ ticketCount: 2 })).body;

  test("cancels the logged-in user's own booking", async () => {
    const event = await saveEvent();
    const token = await userToken();
    const booking = await bookAs(token, event);

    const res = await request(app).delete(`/api/bookings/${booking.id}`).set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(204);
    // kept as a record, marked cancelled
    expect((await prisma.booking.findUnique({ where: { id: booking.id } })).status).toBe("cancelled");
  });

  test("gives the cancelled tickets back to the event's seats", async () => {
    const event = await saveEvent();
    const auth = await signedInUser();
    const book = () => request(app).post(`/api/events/${event.id}/book`).set("Authorization", auth).send({ ticketCount: 200 });

    const full = (await book()).body;
    await request(app).delete(`/api/bookings/${full.id}`).set("Authorization", auth);

    // all 200 seats free again
    expect((await book()).status).toBe(201);
  });

  test("refuses to cancel once the event has started, and keeps it confirmed", async () => {
    const auth = await signedInUser();
    const userId = Number(jwt.decode(auth.split(" ")[1]).sub);
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const event = await prisma.event.create({
      data: { name: "Last Night", venue: "Blue Frog, Mumbai", date: yesterday, price: 499, totalSeats: 200 },
    });
    const booking = await prisma.booking.create({ data: { userId, eventId: event.id, ticketCount: 2, totalPrice: 998 } });

    const res = await request(app).delete(`/api/bookings/${booking.id}`).set("Authorization", auth);

    expect(res.status).toBe(409);
    expect((await prisma.booking.findUnique({ where: { id: booking.id } })).status).toBe("confirmed");
  });

  test("refuses to cancel the same booking twice", async () => {
    const event = await saveEvent();
    const auth = await signedInUser();
    const booking = (await request(app).post(`/api/events/${event.id}/book`).set("Authorization", auth).send({ ticketCount: 2 })).body;

    const first = await request(app).delete(`/api/bookings/${booking.id}`).set("Authorization", auth);
    const second = await request(app).delete(`/api/bookings/${booking.id}`).set("Authorization", auth);

    expect(first.status).toBe(204);
    expect(second.status).toBe(409);
  });

  test("answers 404 for someone else's booking, and keeps it", async () => {
    const event = await saveEvent();
    const token = await userToken();
    const other = await prisma.user.create({ data: { name: "Ravi", email: "ravi@example.com", password: "x" } });
    const theirs = await prisma.booking.create({ data: { userId: other.id, eventId: event.id, ticketCount: 5, totalPrice: 2495 } });

    const res = await request(app).delete(`/api/bookings/${theirs.id}`).set("Authorization", `Bearer ${token}`);

    // 404, not 403, so ids of other people's bookings can't be probed
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: "Booking not found" });
    expect(await prisma.booking.findUnique({ where: { id: theirs.id } })).not.toBeNull();
  });

  test("rejects cancelling without a token", async () => {
    const res = await request(app).delete("/api/bookings/1");

    expect(res.status).toBe(401);
  });

  test("refuses to cancel a booking whose event was cancelled, and keeps it", async () => {
    const event = await saveEvent();
    const token = await userToken();
    const booking = await bookAs(token, event);
    await prisma.event.update({ where: { id: event.id }, data: { deletedAt: new Date() } });

    const res = await request(app).delete(`/api/bookings/${booking.id}`).set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(409);
    expect(await prisma.booking.findUnique({ where: { id: booking.id } })).not.toBeNull();
  });
});
