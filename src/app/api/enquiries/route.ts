import { getServiceById } from "@/lib/catalog";
import { sql } from "@/lib/db";
import { addNotification } from "@/lib/notifications";
import { cleanMultiline, cleanText, isPhone } from "@/lib/validation";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "Send the enquiry as JSON." }, { status: 400 });

  const customerName = cleanText(body.customerName, 80);
  const customerPhone = cleanText(body.customerPhone, 30);
  const customerEmail = cleanText(body.customerEmail, 120);
  const message = cleanMultiline(body.message, 1200);
  const serviceId = body.serviceId ? Number(body.serviceId) : null;

  if (customerName.length < 2 || !isPhone(customerPhone) || message.length < 8) {
    return Response.json({ error: "Enter your name, phone number and a short brief." }, { status: 400 });
  }

  let serviceName = "";
  let resolvedServiceId: number | null = null;
  if (serviceId && Number.isInteger(serviceId)) {
    const service = await getServiceById(serviceId, true);
    if (service) {
      resolvedServiceId = service.id;
      serviceName = service.name;
    }
  }

  await sql(
    `insert into enquiries (service_id, service_name, customer_name, customer_phone, customer_email, message)
     values ($1,$2,$3,$4,$5,$6)`,
    [resolvedServiceId, serviceName, customerName, customerPhone, customerEmail, message],
  );
  await addNotification(
    "enquiry",
    "New enquiry",
    `${customerName} · ${serviceName || "General enquiry"}`,
    "/admin/enquiries",
  );

  return Response.json({ ok: true });
}
