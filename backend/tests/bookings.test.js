const request = require("supertest");
const { app } = require("../src/app");
const { prisma } = require("../src/db");

// real user through register and login, so booking can point at an actual account
async function userToken() {
  const creds = { email: "asha@example.com", password: "s3cret-pass" };
  await request(app).post("/api/auth/register").send({ name: "Asha Rao", ...creds });
  const res = await request(app).post("/api/auth/login").send(creds);
  return res.body.token;
}

const saveEvent = () =>
  prisma.event.create({
    data: { name: "Indie Night", venue: "Blue Frog, Mumbai", date: new Date("2027-01-20T19:00:00.000Z"), price: 499, totalSeats: 200 },
  });

describe("POST /api/events/:id/book", () => {
  test("books tickets for a logged-in user", async () => {
    const event = await saveEvent();
    const token = await userToken();

    const res = await request(app)
      .post(`/api/events/${event.id}/book`)
      .set("Authorization", `Bearer ${token}`)
      .send({ quantity: 2 });

    expect(res.status).toBe(201);
  });

  test("rejects booking without a token", async () => {
    const event = await saveEvent();

    const res = await request(app).post(`/api/events/${event.id}/book`).send({ quantity: 2 });

    expect(res.status).toBe(401);
  });
});
