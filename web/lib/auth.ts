import "server-only";

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { db, getSetting, now, audit } from "./db";

const SESSION_COOKIE = "mk_session";
const CSRF_COOKIE = "mk_csrf";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 16) {
    throw new Error("SESSION_SECRET must be set to a value of at least 16 characters");
  }
  return value;
}

function cookieSecure(): boolean {
  return process.env.COOKIE_SECURE === "true";
}

function hmac(value: string): string {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}

function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

export function hashPassword(password: string, salt = crypto.randomBytes(16).toString("hex")): string {
  const digest = crypto.scryptSync(password, salt, 32).toString("hex");
  return `scrypt:${salt}:${digest}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, digest] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !digest) return false;
  const actual = crypto.scryptSync(password, salt, 32).toString("hex");
  return safeEqual(actual, digest);
}

export function adminConfigured(): boolean {
  return Boolean(getSetting("admin_password_hash", ""));
}

export function configureAdmin(password: string, actor: string): void {
  if (adminConfigured()) throw new Error("Admin already configured");
  db.prepare("INSERT INTO settings (key, value) VALUES ('admin_password_hash', ?)").run(
    hashPassword(password),
  );
  audit(actor, "admin_configured", "settings/admin_password_hash", "initial single-admin setup");
}

export function verifyAdminPassword(password: string): boolean {
  const stored = getSetting("admin_password_hash", "");
  if (!stored) return false;
  return verifyPassword(password, stored);
}

interface SessionPayload {
  user: string;
  expires: number;
  nonce: string;
}

export async function createSession(user = "admin"): Promise<void> {
  const payload: SessionPayload = {
    user,
    expires: Date.now() + SESSION_TTL_MS,
    nonce: crypto.randomBytes(12).toString("hex"),
  };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const token = `${body}.${hmac(body)}`;
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    expires: new Date(payload.expires),
  });
  const csrf = crypto.randomBytes(24).toString("base64url");
  store.set(CSRF_COOKIE, csrf, {
    httpOnly: false,
    secure: cookieSecure(),
    sameSite: "lax",
    path: "/",
    expires: new Date(payload.expires),
  });
  audit(user, "login", "session", "session created");
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const user = (await currentUser()) ?? "unknown";
  store.delete(SESSION_COOKIE);
  store.delete(CSRF_COOKIE);
  audit(user, "logout", "session", "session destroyed");
}

export async function currentUser(): Promise<string | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig || !safeEqual(sig, hmac(body))) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.expires !== "number" || payload.expires < Date.now()) return null;
    return typeof payload.user === "string" ? payload.user : null;
  } catch {
    return null;
  }
}

export async function requireUser(): Promise<string> {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function currentCsrf(): Promise<string> {
  return (await cookies()).get(CSRF_COOKIE)?.value ?? "";
}

export async function verifyCsrf(submitted: string | null): Promise<boolean> {
  if (!submitted) return false;
  return safeEqual(submitted, await currentCsrf());
}

const buckets = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, max = 30, windowMs = 60_000): boolean {
  const nowMs = Date.now();
  const entry = buckets.get(key);
  if (!entry || entry.reset < nowMs) {
    buckets.set(key, { count: 1, reset: nowMs + windowMs });
    return true;
  }
  if (entry.count >= max) return false;
  entry.count += 1;
  return true;
}

export function auditAction(actor: string, action: string, target: string, detail: string): void {
  audit(actor, action, target, detail);
}

export function timestamp(): string {
  return now();
}
