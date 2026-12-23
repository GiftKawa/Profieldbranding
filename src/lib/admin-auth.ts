import { readStaffSession } from "@/lib/staff-auth";

export async function requireAdmin(request: Request): Promise<Response | null> {
  const session = await readStaffSession(request.headers);
  if (session.verified) return null;
  return Response.json({ error: "Sign in to manage the site." }, { status: 401 });
}

export async function readAdmin(headers: Headers) {
  return readStaffSession(headers);
}
