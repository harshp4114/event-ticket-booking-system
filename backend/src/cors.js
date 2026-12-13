// lets listed frontend sites call the api from the browser; list is comma separated
function allowOrigins(list) {
  const allowed = new Set(
    list
      .split(",")
      .map((origin) => origin.trim().replace(/\/$/, ""))
      .filter(Boolean),
  );

  return (req, res, next) => {
    // answer differs per site, so caches must key on it
    res.vary("Origin");
    const origin = req.get("origin");
    if (origin && allowed.has(origin)) {
      res.set("Access-Control-Allow-Origin", origin);
      res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
      res.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE");
    }
    // browser's preflight check needs only the headers above
    if (req.method === "OPTIONS") return res.status(204).end();
    next();
  };
}

module.exports = { allowOrigins };
