import { requireAdmin } from "@/lib/admin-auth";
import { getEnquiries, getQuotations } from "@/lib/catalog";

export async function GET(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;
  const [enquiries, quotations] = await Promise.all([getEnquiries(), getQuotations()]);
  return Response.json({
    newEnquiries: enquiries.filter((item) => item.status === "new").slice(0, 6),
    quotations: quotations.slice(0, 6),
    enquiryCount: enquiries.filter((item) => item.status === "new").length,
    quotationCount: quotations.length,
  });
}
