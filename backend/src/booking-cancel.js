class BookingCancel {
  /** Cancels a user's own confirmed booking before its event starts; its seats go back to the event. */
  constructor(prisma, { id, userId }) {
    this.prisma = prisma;
    this.mine = { id, userId };
  }

  // gives { ok: true }, or { error: "not-found" | "already-cancelled" | "event-cancelled" | "started" }
  async run() {
    // all rules in one update, so a cancel can't slip past a change made at the same moment
    const { count } = await this.prisma.booking.updateMany({
      where: { ...this.mine, status: "confirmed", event: { deletedAt: null, date: { gt: new Date() } } },
      data: { status: "cancelled" },
    });
    if (count) return { ok: true };
    return { error: await this.reason() };
  }

  // nothing changed; find which rule stopped it
  async reason() {
    // owner in the lookup, so someone else's booking looks like it doesn't exist
    const booking = await this.prisma.booking.findFirst({ where: this.mine, include: { event: true } });
    if (!booking) return "not-found";
    if (booking.status === "cancelled") return "already-cancelled";
    if (booking.event.deletedAt) return "event-cancelled";
    return "started";
  }
}

module.exports = { BookingCancel };
