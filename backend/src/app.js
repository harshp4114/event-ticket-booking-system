const express = require("express");
const { prisma } = require("./db");

const app = express();
app.use(express.json());

app.get("/health", async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ ok: true });
});

module.exports = { app };
