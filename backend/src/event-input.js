const isText = (value) => typeof value === "string" && value.trim() !== "";

class EventInput {
  /** Checks the fields an admin sends to add or update an event. */
  constructor(body) {
    const { name, venue, date, price, totalSeats } = body ?? {};
    this.fields = { name, venue, date, price, totalSeats };
  }

  missing() {
    // present check, not truthy, so a free event with price 0 still goes through
    return Object.keys(this.fields).filter((key) => [undefined, null, ""].includes(this.fields[key]));
  }

  invalid() {
    const { name, venue, date, price, totalSeats } = this.fields;
    const ok = {
      name: isText(name),
      venue: isText(venue),
      date: typeof date === "string" && !Number.isNaN(Date.parse(date)),
      // whole rupees only; prisma would quietly round 4.99
      price: Number.isInteger(price) && price >= 0,
      totalSeats: Number.isInteger(totalSeats) && totalSeats > 0,
    };
    return Object.keys(ok).filter((key) => !ok[key]);
  }

  // update sends only some fields; check just those
  invalidSent() {
    return this.invalid().filter((key) => this.fields[key] !== undefined);
  }

  data() {
    // real Date so prisma takes any format Date.parse accepted; undefined keeps it unchanged
    const { date } = this.fields;
    return { ...this.fields, date: date === undefined ? undefined : new Date(date) };
  }
}

module.exports = { EventInput };
