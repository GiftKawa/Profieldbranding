import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { sql } from "@/lib/db";

const scrypt = promisify(scryptCallback);
const cookieName = "profield_staff";
const sessionSeconds = 60 * 60 * 12;

export type StaffRole = "admin" | "employee";

type StaffAccount = {
  email: string;
  password_hash: string;
  display_name: string;
  role: StaffRole;
  password_set: boolean;
};

export type StaffSession = {
  verified: boolean;
  name: string;
  email: string;
  role: StaffRole | "";
};

function authSecret(): string {
  return process.env.AUTH_SECRET?.trim() ?? "";
}

function sign(value: string): string {
  return createHmac("sha256", authSecret()).update(value).digest("base64url");
}

function cookieValue(email: string, expiresAt: number): string {
  const payload = `${email}.${expiresAt}`;
  return `${payload}.${sign(payload)}`;
}

function readCookie(headers: Headers): string {
  const raw = headers.get("cookie") ?? "";
  for (const part of raw.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name === cookieName) return rest.join("=");
  }
  return "";
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("base64url");
  const derived = (await scrypt(password, salt, 32)) as Buffer;
  return `scrypt$${salt}$${derived.toString("base64url")}`;
}

async function passwordMatches(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const derived = (await scrypt(password, salt, 32)) as Buffer;
  const expected = Buffer.from(hash, "base64url");
  return derived.length === expected.length && timingSafeEqual(derived, expected);
}

export async function readStaffSession(headers: Headers): Promise<StaffSession> {
  const empty = { verified: false, name: "", email: "", role: "" as const };
  if (authSecret() === "") return empty;
  const token = readCookie(headers);
  const lastDot = token.lastIndexOf(".");
  if (lastDot < 1) return empty;
  const payload = token.slice(0, lastDot);
  const signature = token.slice(lastDot + 1);
  const expected = sign(payload);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) return empty;
  const split = payload.lastIndexOf(".");
  if (split < 1) return empty;
  const email = payload.slice(0, split);
  const expiresAt = Number(payload.slice(split + 1));
  if (!email || !Number.isFinite(expiresAt) || expiresAt < Date.now() / 1000) return empty;
  const rows = await sql<{ display_name: string; role: StaffRole }>(
    "select display_name, role from staff_accounts where email = $1",
    [email],
  );
  if (!rows[0]) return empty;
  const role = rows[0].role === "admin" ? "admin" : "employee";
  return { verified: true, name: rows[0].display_name, email, role };
}

export async function staffNeedsPassword(email: string): Promise<boolean> {
  const normalized = email.trim().toLowerCase();
  const rows = await sql<{ password_set: boolean }>(
    "select password_set from staff_accounts where email = $1",
    [normalized],
  );
  return Boolean(rows[0] && rows[0].password_set === false);
}

export async function signInStaff(email: string, password: string): Promise<string | null> {
  if (authSecret() === "") return null;
  const normalized = email.trim().toLowerCase();
  const rows = await sql<StaffAccount>(
    "select email, password_hash, display_name, role, password_set from staff_accounts where email = $1",
    [normalized],
  );
  const account = rows[0];
  if (!account || account.password_set === false || !(await passwordMatches(password, account.password_hash))) return null;
  return sessionToken(account.email);
}

export async function setFirstPassword(email: string, password: string): Promise<string | null> {
  if (authSecret() === "") return null;
  const normalized = email.trim().toLowerCase();
  const passwordHash = await hashPassword(password);
  const rows = await sql<{ email: string }>(
    `update staff_accounts
     set password_hash = $2, password_set = true
     where email = $1 and password_set = false
     returning email`,
    [normalized, passwordHash],
  );
  if (!rows[0]) return null;
  return sessionToken(rows[0].email);
}

function sessionToken(email: string): string {
  const expiresAt = Math.floor(Date.now() / 1000) + sessionSeconds;
  return cookieValue(email, expiresAt);
}

export function staffCookie(token: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${cookieName}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${sessionSeconds}${secure}`;
}

export function clearStaffCookie(): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${cookieName}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`;
}
