import { createHash, randomBytes } from "node:crypto";
import { sql } from "@/lib/db";
import { sendStaffEmail, staffActionEmail } from "@/lib/staff-mail";

export type StaffTokenPurpose = "invite" | "reset";

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function issueStaffToken(email: string, purpose: StaffTokenPurpose, hours: number): Promise<string> {
  const recent = await sql<{ id: number }>(
    `select id from staff_auth_tokens
     where email = $1 and purpose = $2 and created_at > now() - interval '1 minute'
     order by created_at desc limit 1`,
    [email, purpose],
  );
  if (recent[0]) {
    throw new Error("An email was just sent. Wait a minute before asking again.");
  }

  const token = randomBytes(32).toString("base64url");
  await sql(
    `update staff_auth_tokens set used_at = now()
     where email = $1 and purpose = $2 and used_at is null`,
    [email, purpose],
  );
  await sql(
    `insert into staff_auth_tokens (email, purpose, token_hash, expires_at)
     values ($1, $2, $3, now() + ($4 || ' hours')::interval)`,
    [email, purpose, hashToken(token), String(hours)],
  );
  return token;
}

export async function readStaffToken(token: string, purpose: StaffTokenPurpose) {
  if (!token || token.length > 120) return null;
  const rows = await sql<{ email: string; display_name: string; password_set: boolean }>(
    `select t.email, a.display_name, a.password_set
     from staff_auth_tokens t
     join staff_accounts a on a.email = t.email
     where t.token_hash = $1 and t.purpose = $2 and t.used_at is null and t.expires_at > now()`,
    [hashToken(token), purpose],
  );
  return rows[0] ?? null;
}

export async function consumeStaffToken(token: string, purpose: StaffTokenPurpose): Promise<string | null> {
  const rows = await sql<{ email: string }>(
    `update staff_auth_tokens
     set used_at = now()
     where token_hash = $1 and purpose = $2 and used_at is null and expires_at > now()
     returning email`,
    [hashToken(token), purpose],
  );
  return rows[0]?.email ?? null;
}

export async function sendStaffInvite(options: {
  email: string;
  name: string;
  role: string;
  origin: string;
}) {
  const token = await issueStaffToken(options.email, "invite", 48);
  const actionUrl = `${options.origin}/staff/invite?token=${encodeURIComponent(token)}`;
  const roleLabel = options.role === "admin" ? "an admin" : "an employee";
  const message = staffActionEmail({
    name: options.name,
    actionUrl,
    intro: `You have been invited to the Profield staff team as ${roleLabel}. Use the link below to set your password and sign in.`,
    button: "Set your password",
    expiry: "This link expires in 48 hours.",
  });
  await sendStaffEmail({
    to: options.email,
    subject: "You're invited to the Profield staff team",
    text: message.text,
    html: message.html,
  });
}

export async function sendStaffReset(options: { email: string; name: string; origin: string }) {
  const token = await issueStaffToken(options.email, "reset", 1);
  const actionUrl = `${options.origin}/staff/reset?token=${encodeURIComponent(token)}`;
  const message = staffActionEmail({
    name: options.name,
    actionUrl,
    intro: "Use the link below to choose a new password for your Profield staff account.",
    button: "Reset your password",
    expiry: "This link expires in 1 hour.",
  });
  await sendStaffEmail({
    to: options.email,
    subject: "Reset your Profield staff password",
    text: message.text,
    html: message.html,
  });
}
