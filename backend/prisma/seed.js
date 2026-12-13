const bcrypt = require("bcrypt");
const { Email } = require("../src/email");

class AdminSeed {
  /** Creates or updates the admin account named in ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD. */
  constructor(prisma, env) {
    this.prisma = prisma;
    this.env = env;
  }

  async run() {
    const { name, email, password } = this.values();
    const passwordHash = await bcrypt.hash(password, 10);
    // upsert: safe to run twice; .env stays the source of truth for the admin's details
    return this.prisma.user.upsert({
      where: { email },
      create: { name, email, password: passwordHash, role: "admin" },
      update: { name, password: passwordHash, role: "admin" },
    });
  }

  values() {
    const missing = ["ADMIN_NAME", "ADMIN_EMAIL", "ADMIN_PASSWORD"].filter((key) => !this.env[key]?.trim());
    if (missing.length) throw new Error(`Set ${missing.join(", ")} in .env`);

    const email = new Email(this.env.ADMIN_EMAIL);
    if (!email.isValid()) throw new Error("ADMIN_EMAIL is not a valid email");

    return { name: this.env.ADMIN_NAME.trim(), email: email.value, password: this.env.ADMIN_PASSWORD };
  }
}

// run with: npm run db:seed (loads .env)
if (require.main === module) {
  const { prisma } = require("../src/db");
  new AdminSeed(prisma, process.env)
    .run()
    .then((admin) => console.log(`Admin ready: ${admin.email}`))
    .catch((err) => {
      console.error(`Seed failed: ${err.message}`);
      process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
}

module.exports = { AdminSeed };
