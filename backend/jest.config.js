/** @type {import("jest").Config} */
module.exports = {
  testEnvironment: "node",
  // plain js, nothing to compile
  transform: {},
  globalSetup: "<rootDir>/tests/migrate.js",
  setupFiles: ["<rootDir>/tests/env.js"],
  setupFilesAfterEnv: ["<rootDir>/tests/setup.js"],
  // one shared test db, so files must not run in parallel
  maxWorkers: 1,
};
