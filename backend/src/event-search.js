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
    // soft-deleted events never show in search
    const where = { deletedAt: null };
    if (name) where.name = { contains: name, mode: "insensitive" };
    if (venue) where.venue = { contains: venue, mode: "insensitive" };
    if (from || to) {
      where.date = {};
      if (from) where.date.gte = new Date(from);
      if (to) this.addEnd(where.date, to);
    }
    return where;
  }

  addEnd(range, to) {
    // plain date (2027-02-10) counts whole day, up to next midnight utc
    if (/^\d{4}-\d{2}-\d{2}$/.test(to)) range.lt = new Date(Date.parse(to) + 24 * 60 * 60 * 1000);
    else range.lte = new Date(to);
  }
}

module.exports = { EventSearch };
