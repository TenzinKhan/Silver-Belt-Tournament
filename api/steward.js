import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "silver_belt_steward";
const SESSION_SECONDS = 6 * 60 * 60;

function safeEqual(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

function signature(expiresAt, secret) {
  return createHmac("sha256", secret)
    .update(String(expiresAt))
    .digest("base64url");
}

function readCookie(req, name) {
  const cookieHeader = req.headers.cookie || "";
  for (const part of cookieHeader.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    const key = part.slice(0, index).trim();
    if (key === name) return part.slice(index + 1).trim();
  }
  return "";
}

function validSession(req, secret) {
  if (!secret) return false;
  const token = readCookie(req, COOKIE_NAME);
  const separator = token.indexOf(".");
  if (separator < 1) return false;

  const expiresAt = token.slice(0, separator);
  const providedSignature = token.slice(separator + 1);
  if (!/^\d{13}$/.test(expiresAt) || Number(expiresAt) <= Date.now()) return false;

  const expectedSignature = signature(expiresAt, secret);
  return safeEqual(providedSignature, expectedSignature);
}

function setSessionCookie(res, token) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${SESSION_SECONDS}`
  );
}

function clearSessionCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
  );
}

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

  const secret = process.env.STEWARD_SESSION_SECRET;

  if (req.method === "GET") {
    return res.status(200).json({ authenticated: validSession(req, secret) });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const body = readBody(req);

  if (body.action === "lock") {
    clearSessionCookie(res);
    return res.status(200).json({ authenticated: false });
  }

  if (body.action !== "unlock") {
    return res.status(400).json({ error: "Unknown steward action." });
  }

  const expectedPin = process.env.STEWARD_PIN;
  if (!expectedPin || !secret) {
    return res.status(503).json({
      authenticated: false,
      error: "The steward PIN has not yet been configured in Vercel."
    });
  }

  const suppliedPin = String(body.pin || "");
  if (!/^\d{4}$/.test(expectedPin) || !/^\d{4}$/.test(suppliedPin) || !safeEqual(suppliedPin, expectedPin)) {
    return res.status(401).json({ authenticated: false, error: "Incorrect PIN. Please try again." });
  }

  const expiresAt = String(Date.now() + SESSION_SECONDS * 1000);
  const token = `${expiresAt}.${signature(expiresAt, secret)}`;
  setSessionCookie(res, token);
  return res.status(200).json({ authenticated: true });
}
