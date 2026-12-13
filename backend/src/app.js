const bcrypt = require("bcrypt");
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const { requireAdmin, requireLogin } = require("./auth");
const { prisma } = require("./db");
const { Email } = require("./email");
const { EventInput } = require("./event-input");
const { EventSearch } = require("./event-search");
const { BookingCancel } = require("./booking-cancel");
const { SeatBooking } = require("./seat-booking");
const { SeatsLeft } = require("./seats-left");

// soft-deleted events stay in db for bookings but are hidden everywhere else
const notDeleted = { deletedAt: null };

const app = express();
app.use(express.json());

app.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});

app.post("/api/auth/register", async (req, res) => {
  const { name, email: rawEmail, password } = req.body ?? {};
  if (!name || !rawEmail || !password) {
    return res.status(400).json({ error: "Name, email and password are required" });
  }

  const email = new Email(rawEmail);
  if (!email.isValid()) return res.status(400).json({ error: "Invalid email" });

  const passwordHash = await bcrypt.hash(password, 10);
  try {
    await prisma.user.create({ data: { name, email: email.value, password: passwordHash } });
  } catch (err) {
    if (err.code === "P2002") return res.status(409).json({ error: "Email already registered" });
    throw err;
  }
  res.status(201).end();
});

const loginLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many login attempts, try again later" },
});

app.post("/api/auth/login", loginLimit, async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

  const user = await prisma.user.findUnique({ where: { email: new Email(email).value } });

  // same reply for unknown email and wrong password, so emails can't be probed
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = jwt.sign({ sub: String(user.id), role: user.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
  res.status(200).json({ token, name: user.name });
});

app.get("/api/events", requireLogin, async (_req, res) => {
  // soonest first; without an order postgres may return rows in any order
  // upcoming only; past events are over and can't be booked
  const events = await prisma.event.findMany({ where: { ...notDeleted, date: { gt: new Date() } }, orderBy: { date: "asc" } });
  res.status(200).json(await new SeatsLeft(prisma).addTo(events));
});

app.get("/api/events/search", requireLogin, async (req, res) => {
  const search = new EventSearch(req.query);

  const badDates = search.badDates();
  if (badDates.length) return res.status(400).json({ error: `Invalid: ${badDates.join(", ")}` });

  const events = await prisma.event.findMany({ where: search.where(), orderBy: { date: "asc" } });
  res.status(200).json(await new SeatsLeft(prisma).addTo(events));
});

// after /search, else "search" is read as an id
app.get("/api/events/:id", requireLogin, async (req, res) => {
  const id = Number(req.params.id);
  const event = Number.isInteger(id) ? await prisma.event.findUnique({ where: { id, ...notDeleted } }) : null;
  if (!event) return res.status(404).json({ error: "Event not found" });
  const [withSeats] = await new SeatsLeft(prisma).addTo([event]);
  res.status(200).json(withSeats);
});

app.post("/api/events", requireAdmin, async (req, res) => {
  const input = new EventInput(req.body);

  const missing = input.missing();
  if (missing.length) return res.status(400).json({ error: `Missing: ${missing.join(", ")}` });

  const invalid = input.invalid();
  if (invalid.length) return res.status(400).json({ error: `Invalid: ${invalid.join(", ")}` });

  const event = await prisma.event.create({ data: input.data() });
  res.status(201).json(event);
});

app.patch("/api/events/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ error: "Event not found" });

  const input = new EventInput(req.body);
  const invalid = input.invalidSent();
  if (invalid.length) return res.status(400).json({ error: `Invalid: ${invalid.join(", ")}` });

  try {
    const event = await prisma.event.update({ where: { id, ...notDeleted }, data: input.data() });
    res.status(200).json(event);
  } catch (err) {
    // P2025: no event with that id
    if (err.code === "P2025") return res.status(404).json({ error: "Event not found" });
    throw err;
  }
});

app.delete("/api/events/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ error: "Event not found" });

  try {
    // soft delete: bookings keep pointing at it and show as event cancelled
    await prisma.event.update({ where: { id, ...notDeleted }, data: { deletedAt: new Date() } });
  } catch (err) {
    // P2025: no event with that id
    if (err.code === "P2025") return res.status(404).json({ error: "Event not found" });
    throw err;
  }
  res.status(204).end();
});

app.put("/api/events/:id/add-seats", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ error: "Event not found" });

  const { seats } = req.body ?? {};
  if (!Number.isInteger(seats) || seats < 1) return res.status(400).json({ error: "Invalid: seats" });

  try {
    // increment in db, so a booking at the same moment can't be lost
    const event = await prisma.event.update({ where: { id, ...notDeleted }, data: { totalSeats: { increment: seats } } });
    res.status(200).json(event);
  } catch (err) {
    // P2025: no event with that id
    if (err.code === "P2025") return res.status(404).json({ error: "Event not found" });
    throw err;
  }
});

app.post("/api/events/:id/book", requireLogin, async (req, res) => {
  const eventId = Number(req.params.id);
  if (!Number.isInteger(eventId)) return res.status(404).json({ error: "Event not found" });

  const { ticketCount } = req.body ?? {};
  if (!Number.isInteger(ticketCount) || ticketCount < 1) return res.status(400).json({ error: "Invalid: ticketCount" });

  const result = await new SeatBooking(prisma, { userId: Number(req.user.sub), eventId, ticketCount }).book();
  if (result.error === "not-found") return res.status(404).json({ error: "Event not found" });
  if (result.error === "past") return res.status(409).json({ error: "Event has already happened" });
  if (result.error === "sold-out") return res.status(409).json({ error: `Only ${result.left} seats left` });
  res.status(201).json(result.booking);
});

app.get("/api/bookings/me", requireLogin, async (req, res) => {
  const bookings = await prisma.booking.findMany({
    where: { userId: Number(req.user.sub) },
    include: { event: true },
    // soonest event first, like the events list
    orderBy: { event: { date: "asc" } },
  });
  // stored status, except bookings of an admin-deleted event show as event_cancelled
  const withStatus = bookings.map((b) => ({ ...b, status: b.event.deletedAt ? "event_cancelled" : b.status }));
  res.status(200).json(withStatus);
});

const cancelRefusals = {
  "already-cancelled": "Booking is already cancelled",
  "event-cancelled": "Event was cancelled, booking can't be cancelled",
  started: "Event has already started, booking can't be cancelled",
};

app.delete("/api/bookings/:id", requireLogin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(404).json({ error: "Booking not found" });

  const result = await new BookingCancel(prisma, { id, userId: Number(req.user.sub) }).run();
  if (result.ok) return res.status(204).end();
  if (result.error === "not-found") return res.status(404).json({ error: "Booking not found" });
  res.status(409).json({ error: cancelRefusals[result.error] });
});

module.exports = { app };
