import { requireAdmin } from "@/lib/admin-auth";
import { sql } from "@/lib/db";
import { sendStaffInvite } from "@/lib/staff-tokens";

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "Choose a staff account." }, { status: 400 });

  const rows = await sql<{ email: string; display_name: string; role: string; password_set: boolean }>(
    "select email, display_name, role, password_set from staff_accounts where id = $1",
    [id],
  );
  const account = rows[0];
  if (!account) return Response.json({ error: "That staff account was not found." }, { status: 404 });
  if (account.password_set) {
    return Response.json({ error: "That staff account already has a password." }, { status: 400 });
  }

  try {
    await sendStaffInvite({
      email: account.email,
      name: account.display_name,
      role: account.role,
      origin: new URL(request.url).origin,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not send that invite email.";
    return Response.json({ error: message }, { status: 502 });
  }
  return Response.json({ ok: true });
}
