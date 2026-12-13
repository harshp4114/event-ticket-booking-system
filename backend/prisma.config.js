const { existsSync } = require("node:fs");
const { defineConfig, env } = require("prisma/config");

// jest sets NODE_ENV=test, so migrations then hit test db; shell vars still win
const envFile = process.env.NODE_ENV === "test" ? ".env.test" : ".env";
if (existsSync(envFile)) process.loadEnvFile(envFile);

module.exports = defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url: env("DATABASE_URL") },
});
