import { signInStaff, staffCookie, staffNeedsPassword } from "@/lib/staff-auth";
import { cleanText } from "@/lib/validation";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const email = cleanText(body?.email, 120);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!email) {
    return Response.json({ error: "Enter the staff email." }, { status: 400 });
  }
  if (await staffNeedsPassword(email)) {
    return Response.json({ needsPassword: true });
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
