const { execSync } = require("node:child_process");

// bring test db schema up to date once per run
module.exports = function migrateTestDb() {
  execSync("npx prisma migrate deploy", { stdio: "inherit", env: { ...process.env, NODE_ENV: "test" } });
};
