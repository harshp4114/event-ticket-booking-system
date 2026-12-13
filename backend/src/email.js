class Email {
  /** Email as typed by a user, trimmed and lowercased so case never matters. */
  constructor(raw) {
    this.value = String(raw ?? "").trim().toLowerCase();
  }

  isValid() {
    // ponytail: shape check only (x@y.z), not full RFC 5322; swap for a validator lib if needed
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.value);
  }
}

module.exports = { Email };
