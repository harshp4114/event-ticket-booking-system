const jwt = require("jsonwebtoken");

// claims from "Authorization: Bearer <jwt>", or null if missing, forged or expired
function tokenClaims(req) {
  const [scheme, token] = (req.get("authorization") ?? "").split(" ");
  if (scheme !== "Bearer" || !token) return null;
  try {
    return jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
  } catch {
    return null;
  }
}

function requireLogin(req, res, next) {
  const claims = tokenClaims(req);
  if (!claims) return res.status(401).json({ error: "Login required" });
  req.user = claims;
  next();
}

function requireAdmin(req, res, next) {
  const claims = tokenClaims(req);
  if (!claims) return res.status(401).json({ error: "Login required" });
  if (claims.role !== "admin") return res.status(403).json({ error: "Admins only" });
  req.user = claims;
  next();
}

module.exports = { requireAdmin, requireLogin };
