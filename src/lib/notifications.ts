import { sql } from "@/lib/db";

export type StaffNotification = {
  id: number;
  kind: "enquiry" | "quotation" | "quotation_accepted";
  title: string;
  body: string;
  href: string;
  created_at: string;
  read: boolean;
};

export async function addNotification(
  kind: StaffNotification["kind"],
  title: string,
  body: string,
  href: string,
) {
  await sql(
    `insert into staff_notifications (kind, title, body, href) values ($1, $2, $3, $4)`,
    [kind, title, body, href],
  );
}

export async function listNotifications(email: string): Promise<StaffNotification[]> {
  return sql<StaffNotification>(
    `select n.id, n.kind, n.title, n.body, n.href, n.created_at::text as created_at,
            (r.notification_id is not null) as read
     from staff_notifications n
     left join staff_notification_reads r
       on r.notification_id = n.id and r.staff_email = $1
     order by n.created_at desc
     limit 30`,
    [email],
  );
}
