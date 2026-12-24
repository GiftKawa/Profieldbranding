import { sql } from "@/lib/db";
import { sendStaffInvite, sendStaffReset } from "@/lib/staff-tokens";
import { cleanText, isEmail } from "@/lib/validation";

const generic = "If that staff email is registered, a password email has been sent.";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { email?: unknown } | null;
  const email = cleanText(body?.email, 120).toLowerCase();
  if (!isEmail(email)) {
    return Response.json({ error: "Enter the staff email." }, { status: 400 });
  }

  const rows = await sql<{ display_name: string; role: string; password_set: boolean }>(
    "select display_name, role, password_set from staff_accounts where email = $1",
    [email],
  );
  const account = rows[0];
  if (!account) return Response.json({ ok: true, message: generic });

  try {
    const origin = new URL(request.url).origin;
    if (account.password_set) {
      await sendStaffReset({ email, name: account.display_name, origin });
    } else {
      await sendStaffInvite({ email, name: account.display_name, role: account.role, origin });
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    if (message.includes("Wait a minute")) {
      return Response.json({ ok: true, message: "An email was just sent. Wait a minute before asking again." });
    }
    return Response.json({ error: "Could not send that email. Try again shortly." }, { status: 502 });
  }

  return Response.json({ ok: true, message: generic });
}
