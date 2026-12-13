class SeatBooking {
  /** Books seats for a user, never more than the event has left. */
  constructor(prisma, { userId, eventId, quantity }) {
    this.prisma = prisma;
    this.userId = userId;
    this.eventId = eventId;
    this.quantity = quantity;
  }

  // gives { booking }, or { error: "not-found" }, or { error: "sold-out", left }
  async book() {
    return this.prisma.$transaction(async (tx) => {
      // lock event row so two people can't both take the last seats
      const [event] = await tx.$queryRaw`SELECT "totalSeats" FROM "Event" WHERE id = ${this.eventId} FOR UPDATE`;
      if (!event) return { error: "not-found" };

      const booked = await tx.booking.aggregate({ where: { eventId: this.eventId }, _sum: { quantity: true } });
      const left = event.totalSeats - (booked._sum.quantity ?? 0);
      if (this.quantity > left) return { error: "sold-out", left };

      const booking = await tx.booking.create({
        data: { userId: this.userId, eventId: this.eventId, quantity: this.quantity },
      });
      return { booking };
    });
  }
}

module.exports = { SeatBooking };
