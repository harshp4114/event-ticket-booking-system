class EventSearch {
  /** Turns ?name, ?venue, ?from, ?to into a prisma filter; each is optional. */
  constructor(query) {
    this.query = query ?? {};
  }

  badDates() {
    return ["from", "to"].filter((key) => this.query[key] !== undefined && Number.isNaN(Date.parse(this.query[key])));
  }

  where() {
    const { name, venue, from, to } = this.query;
    const where = {};
    if (name) where.name = { contains: name, mode: "insensitive" };
    if (venue) where.venue = { contains: venue, mode: "insensitive" };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      // plain date means midnight, so events later that day are left out
      if (to) where.date.lte = new Date(to);
    }
    return where;
  }
}

module.exports = { EventSearch };
