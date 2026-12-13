const { readFileSync } = require("node:fs");
const { parseEnv } = require("node:util");

// jest sandboxes process.env, so loadEnvFile can't reach it; shell vars still win
for (const [key, value] of Object.entries(parseEnv(readFileSync(".env.test", "utf8")))) {
  process.env[key] ??= value;
}
