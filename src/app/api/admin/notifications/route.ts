import { requireStaff } from "@/lib/admin-auth";
import { listNotifications } from "@/lib/notifications";
import { readStaffSession } from "@/lib/staff-auth";
import { sql } from "@/lib/db";

export async function GET(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const session = await readStaffSession(request.headers);
  const notifications = await listNotifications(session.email);
  return Response.json({
    unread: notifications.filter((item) => !item.read).length,
    notifications,
  });
}

export async function PATCH(request: Request) {
  const denied = await requireStaff(request);
  if (denied) return denied;
  const session = await readStaffSession(request.headers);
  const body = (await request.json().catch(() => null)) as { id?: unknown; all?: unknown } | null;
  if (body?.all === true) {
    await sql(
      `insert into staff_notification_reads (notification_id, staff_email)
       select id, $1 from staff_notifications
       on conflict (notification_id, staff_email) do nothing`,
      [session.email],
    );
    return Response.json({ ok: true });
  }
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return Response.json({ error: "Choose a notification." }, { status: 400 });
  await sql(
    `insert into staff_notification_reads (notification_id, staff_email)
     values ($1, $2)
     on conflict (notification_id, staff_email) do nothing`,
    [id, session.email],
  );
  return Response.json({ ok: true });
}
