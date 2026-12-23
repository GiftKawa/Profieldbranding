import { clearStaffCookie } from "@/lib/staff-auth";

export async function POST() {
  return Response.json({ ok: true }, { headers: { "set-cookie": clearStaffCookie() } });
}
