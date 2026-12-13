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
  const { name, password } = req.body;
  const email = new Email(req.body.email);
  if (!email.isValid()) return res.status(400).json({ error: "Invalid email" });

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { name, email: email.value, password: passwordHash } });
  res.status(201).end();
});

module.exports = { app };
