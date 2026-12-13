class SeatBooking {
  /** Books seats for a user, never more than the event has left. */
  constructor(prisma, { userId, eventId, ticketCount }) {
    this.prisma = prisma;
    this.userId = userId;
    this.eventId = eventId;
    this.ticketCount = ticketCount;
  }

  // gives { booking }, or { error: "not-found" | "past" }, or { error: "sold-out", left }
  async book() {
    return this.prisma.$transaction(async (tx) => {
      // lock event row so two people can't both take the last seats
      const [event] = await tx.$queryRaw`SELECT "totalSeats", "date", "price" FROM "Event" WHERE id = ${this.eventId} AND "deletedAt" IS NULL FOR UPDATE`;
      if (!event) return { error: "not-found" };
      if (event.date <= new Date()) return { error: "past" };

      const booked = await tx.booking.aggregate({ where: { eventId: this.eventId, status: "confirmed" }, _sum: { ticketCount: true } });
      const left = event.totalSeats - (booked._sum.ticketCount ?? 0);
      if (this.ticketCount > left) return { error: "sold-out", left };

      const booking = await tx.booking.create({
        data: {
          userId: this.userId,
          eventId: this.eventId,
          ticketCount: this.ticketCount,
          // price read under the lock, so total matches price at booking time
          totalPrice: event.price * this.ticketCount,
        },
      });
      return { booking };
    });
  }
}

module.exports = { SeatBooking };
