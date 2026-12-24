import { consumeStaffToken, readStaffToken, type StaffTokenPurpose } from "@/lib/staff-tokens";
import { setStaffPassword, staffCookie } from "@/lib/staff-auth";
import { cleanText } from "@/lib/validation";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const token = cleanText(body?.token, 120);
  const purpose = body?.purpose === "reset" ? "reset" : body?.purpose === "invite" ? "invite" : null;
  const password = typeof body?.password === "string" ? body.password : "";
  const confirm = typeof body?.confirm === "string" ? body.confirm : "";
  if (!purpose || !token) {
    return Response.json({ error: "Open the link from your email to set a password." }, { status: 400 });
  }
  if (password.length < 8) {
    return Response.json({ error: "Choose a password of at least 8 characters." }, { status: 400 });
  }
  if (password !== confirm) {
    return Response.json({ error: "The two passwords do not match." }, { status: 400 });
  }

  const record = await readStaffToken(token, purpose as StaffTokenPurpose);
  if (!record) {
    return Response.json({ error: "That email link is invalid or has expired. Ask for a new one." }, { status: 400 });
  }
  if (purpose === "invite" && record.password_set) {
    return Response.json({ error: "This account already has a password. Sign in with it." }, { status: 400 });
  }

  const email = await consumeStaffToken(token, purpose);
  if (!email) {
    return Response.json({ error: "That email link is invalid or has expired. Ask for a new one." }, { status: 400 });
  }
  const session = await setStaffPassword(email, password);
  if (!session) {
    return Response.json({ error: "Could not save that password." }, { status: 500 });
  }
  return Response.json({ ok: true }, { headers: { "set-cookie": staffCookie(session) } });
}
