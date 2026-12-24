import { requireAdmin } from "@/lib/admin-auth";
import { hashPassword, readStaffSession, type StaffRole } from "@/lib/staff-auth";
import { randomBytes } from "node:crypto";
import { sql } from "@/lib/db";
import { sendStaffInvite } from "@/lib/staff-tokens";
import { cleanText, isEmail } from "@/lib/validation";

type EmployeeRow = {
  id: number;
  email: string;
  display_name: string;
  role: StaffRole;
  password_set: boolean;
  created_at: string;
};

function readRole(value: unknown): StaffRole {
  return value === "admin" ? "admin" : "employee";
}

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const rows = await sql<EmployeeRow>(
    `select id, email, display_name, role, password_set, created_at::text as created_at
     from staff_accounts
     order by role, display_name, email`,
  );
  return Response.json(rows);
}

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = cleanText(body?.email, 120).toLowerCase();
  const displayName = cleanText(body?.displayName, 80);
  const role = readRole(body?.role);
  if (!isEmail(email) || displayName.length < 2) {
    return Response.json({ error: "Add a name and email." }, { status: 400 });
  }
  const existing = await sql<{ id: number }>("select id from staff_accounts where email = $1", [email]);
  if (existing[0]) return Response.json({ error: "That email already has a staff account." }, { status: 409 });
  const passwordHash = await hashPassword(randomBytes(24).toString("base64url"));
  await sql(
    `insert into staff_accounts (email, password_hash, display_name, role, password_set)
     values ($1, $2, $3, $4, false)`,
    [email, passwordHash, displayName, role],
  );
  try {
    await sendStaffInvite({
      email,
      name: displayName,
      role,
      origin: new URL(request.url).origin,
    });
  } catch {
    return Response.json({
      ok: true,
      warning: "The staff account was added, but the invite email could not be sent. Use Resend invite.",
    });
  }
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const session = await readStaffSession(request.headers);
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "Choose a staff account." }, { status: 400 });
  const rows = await sql<{ email: string; role: StaffRole }>(
    "select email, role from staff_accounts where id = $1",
    [id],
  );
  const account = rows[0];
  if (!account) return Response.json({ error: "That staff account was not found." }, { status: 404 });
  if (account.email === session.email) {
    return Response.json({ error: "You cannot remove your own account." }, { status: 400 });
  }
  if (account.role === "admin") {
    const admins = await sql<{ count: string }>("select count(*)::text as count from staff_accounts where role = 'admin'");
    if (Number(admins[0]?.count ?? 0) < 2) {
      return Response.json({ error: "Keep at least one admin account." }, { status: 400 });
    }
  }
  await sql("delete from staff_auth_tokens where email = $1", [account.email]);
  await sql("delete from staff_accounts where id = $1", [id]);
  return Response.json({ ok: true });
}
