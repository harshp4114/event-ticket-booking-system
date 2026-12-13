const bcrypt = require("bcrypt");
const express = require("express");
const { prisma } = require("./db");
const { Email } = require("./email");

const app = express();
app.use(express.json());

app.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});

app.post("/api/auth/register", async (req, res) => {
  // express 5 leaves body undefined when request has no json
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
    // P2002: db unique rule on email hit, someone already has it
    if (err.code === "P2002") return res.status(409).json({ error: "Email already registered" });
    throw err;
  }
  res.status(201).end();
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

  const user = await prisma.user.findUnique({ where: { email: new Email(email).value } });

  // same reply for unknown email and wrong password, so emails can't be probed
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid email or password" });
  }
  res.status(200).end();
});

module.exports = { app };
