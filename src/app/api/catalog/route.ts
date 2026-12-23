import { getCategories, getServices, getSettings } from "@/lib/catalog";

export async function GET() {
  const [settings, categories, services] = await Promise.all([
    getSettings(),
    getCategories(true),
    getServices({ publishedOnly: true }),
  ]);
  return Response.json({
    settings: {
      business_name: settings.business_name,
      phone: settings.phone,
      whatsapp: settings.whatsapp,
    },
    categories,
    services: services.filter((service) => service.quote_mode === "instant"),
  });
}
