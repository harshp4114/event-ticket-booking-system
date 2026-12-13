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
  await prisma.user.create({ data: { name, email, password } });
  res.status(201).end();
});

module.exports = { app };
