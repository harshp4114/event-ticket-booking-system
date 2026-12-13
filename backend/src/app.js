const bcrypt = require("bcrypt");
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const { requireAdmin } = require("./auth");
const { prisma } = require("./db");
const { Email } = require("./email");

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
  res.status(200).json({ token });
});

app.get("/api/events", async (_req, res) => {
  // soonest first; without an order postgres may return rows in any order
  const events = await prisma.event.findMany({ orderBy: { date: "asc" } });
  res.status(200).json(events);
});

app.post("/api/events", requireAdmin, async (req, res) => {
  const { name, venue, date, price, totalSeats } = req.body ?? {};
  const fields = { name, venue, date, price, totalSeats };

  // present check, not truthy, so a free event with price 0 still goes through
  const missing = Object.keys(fields).filter((key) => [undefined, null, ""].includes(fields[key]));
  if (missing.length) return res.status(400).json({ error: `Missing: ${missing.join(", ")}` });

  const event = await prisma.event.create({ data: { name, venue, date, price, totalSeats } });
  res.status(201).json(event);
});

module.exports = { app };
