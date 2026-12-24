import { setFirstPassword, staffCookie } from "@/lib/staff-auth";
import { cleanText } from "@/lib/validation";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = cleanText(body?.email, 120);
  const password = typeof body?.password === "string" ? body.password : "";
  const confirm = typeof body?.confirm === "string" ? body.confirm : "";
  if (!email || password.length < 8) {
    return Response.json({ error: "Choose a password of at least 8 characters." }, { status: 400 });
  }
  if (password !== confirm) {
    return Response.json({ error: "The two passwords do not match." }, { status: 400 });
  }
  const token = await setFirstPassword(email, password);
  if (!token) {
    return Response.json({ error: "This account already has a password. Sign in with it." }, { status: 400 });
  }
  return Response.json({ ok: true }, { headers: { "set-cookie": staffCookie(token) } });
}
