import { createHmac, timingSafeEqual } from "node:crypto";

const COOKIE_NAME = "silver_belt_steward";
export const STEWARD_SESSION_SECONDS = 6 * 60 * 60;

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
    if (part.slice(0, index).trim() === name) return part.slice(index + 1).trim();
  }
  return "";
}

export function isStewardAuthenticated(req) {
  const secret = process.env.STEWARD_SESSION_SECRET;
  if (!secret) return false;
  const token = readCookie(req, COOKIE_NAME);
  const separator = token.indexOf(".");
  if (separator < 1) return false;
  const expiresAt = token.slice(0, separator);
  const providedSignature = token.slice(separator + 1);
  if (!/^\d{13}$/.test(expiresAt) || Number(expiresAt) <= Date.now()) return false;
  return safeEqual(providedSignature, signature(expiresAt, secret));
}

export function createStewardSessionToken() {
  const secret = process.env.STEWARD_SESSION_SECRET;
  if (!secret) throw new Error("Missing STEWARD_SESSION_SECRET");
  const expiresAt = String(Date.now() + STEWARD_SESSION_SECONDS * 1000);
  return `${expiresAt}.${signature(expiresAt, secret)}`;
}

export function setStewardSessionCookie(res, token) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${STEWARD_SESSION_SECONDS}`
  );
}

export function clearStewardSessionCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
  );
}

export function safeSecretEqual(left, right) {
  return safeEqual(left, right);
}
