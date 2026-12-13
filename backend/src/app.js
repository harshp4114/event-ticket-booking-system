const bcrypt = require("bcrypt");
const express = require("express");
const { prisma } = require("./db");

const app = express();
app.use(express.json());

app.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({ data: { name, email, password: passwordHash } });
  res.status(201).end();
});

module.exports = { app };
