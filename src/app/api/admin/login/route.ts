import { sql } from "@/lib/db";
import { signInStaff, staffCookie, staffNeedsPassword } from "@/lib/staff-auth";
import { sendStaffInvite } from "@/lib/staff-tokens";
import { cleanText } from "@/lib/validation";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = cleanText(body?.email, 120).toLowerCase();
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email) {
    return Response.json({ error: "Enter the staff email." }, { status: 400 });
  }
  if (await staffNeedsPassword(email)) {
    const rows = await sql<{ display_name: string; role: string }>(
      "select display_name, role from staff_accounts where email = $1",
      [email],
    );
    try {
      await sendStaffInvite({
        email,
        name: rows[0]?.display_name || "there",
        role: rows[0]?.role || "employee",
        origin: new URL(request.url).origin,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (message.includes("Wait a minute")) {
        return Response.json({
          needsInvite: true,
          message: "Check your email for the invite link to set your password. An email was just sent.",
        });
      }
      return Response.json({ error: "Could not send the invite email. Ask an admin to resend it." }, { status: 502 });
    }
    return Response.json({
      needsInvite: true,
      message: "Check your email for the invite link to set your password and sign in.",
    });
  }
  if (password.length < 8) {
    return Response.json({ error: "Enter the staff email and password." }, { status: 400 });
  }
  const token = await signInStaff(email, password);
  if (!token) {
    return Response.json({ error: "That email or password is not correct." }, { status: 401 });
  }
  return Response.json(
    { ok: true },
    { headers: { "set-cookie": staffCookie(token) } },
  );
}
