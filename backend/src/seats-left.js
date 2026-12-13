class SeatsLeft {
  /** Adds seatsLeft to events: total seats minus tickets in confirmed bookings. */
  constructor(prisma) {
    this.prisma = prisma;
  }

  async addTo(events) {
    // one grouped query for the whole list, not one per event
    const booked = await this.prisma.booking.groupBy({
      by: ["eventId"],
      where: { eventId: { in: events.map((event) => event.id) }, status: "confirmed" },
      _sum: { ticketCount: true },
    });
    const taken = new Map(booked.map((row) => [row.eventId, row._sum.ticketCount ?? 0]));
    return events.map((event) => ({ ...event, seatsLeft: event.totalSeats - (taken.get(event.id) ?? 0) }));
  }
}

module.exports = { SeatsLeft };
