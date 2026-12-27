import {
  isStewardAuthenticated,
  createStewardSessionToken,
  setStewardSessionCookie,
  clearStewardSessionCookie,
  safeSecretEqual
} from "./_lib/steward-auth.js";

function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  return {};
}

export default function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, private");
  res.setHeader("Vary", "Cookie");

  if (req.method === "GET") {
    return res.status(200).json({ authenticated: isStewardAuthenticated(req) });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const body = readBody(req);

  if (body.action === "lock") {
    clearStewardSessionCookie(res);
    return res.status(200).json({ authenticated: false });
  }

  if (body.action !== "unlock") {
    return res.status(400).json({ error: "Unknown steward action." });
  }

  const expectedPin = process.env.STEWARD_PIN;
  if (!expectedPin || !process.env.STEWARD_SESSION_SECRET) {
    return res.status(503).json({
      authenticated: false,
      error: "The steward PIN has not yet been configured in Vercel."
    });
  }

  const suppliedPin = String(body.pin || "");
  if (!/^\d{4}$/.test(expectedPin) || !/^\d{4}$/.test(suppliedPin) || !safeSecretEqual(suppliedPin, expectedPin)) {
    return res.status(401).json({ authenticated: false, error: "Incorrect PIN. Please try again." });
  }

  setStewardSessionCookie(res, createStewardSessionToken());
  return res.status(200).json({ authenticated: true });
}
