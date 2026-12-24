import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { readStaffSession, type StaffSession } from "@/lib/staff-auth";

export async function requireStaff(request: Request): Promise<Response | null> {
  const session = await readStaffSession(request.headers);
  if (session.verified) return null;
  return Response.json({ error: "Sign in to manage the site." }, { status: 401 });
}

export async function requireAdmin(request: Request): Promise<Response | null> {
  const session = await readStaffSession(request.headers);
  if (!session.verified) {
    return Response.json({ error: "Sign in to manage the site." }, { status: 401 });
  }
  if (session.role !== "admin") {
    return Response.json({ error: "Only an admin can change this." }, { status: 403 });
  }
  return null;
}

export async function readAdmin(headerList: Headers) {
  return readStaffSession(headerList);
}

export async function requireAdminPage(): Promise<StaffSession> {
  const session = await readStaffSession(await headers());
  if (!session.verified || session.role !== "admin") redirect("/admin");
  return session;
}
