import { sql } from "@/lib/db";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!UUID.test(id)) return new Response("Not found", { status: 404 });
  const rows = await sql<{ mime: string; bytes: Uint8Array }>(
    "select mime, bytes from media where id = $1",
    [id],
  );
  const file = rows[0];
  if (!file) return new Response("Not found", { status: 404 });
  return new Response(Buffer.from(file.bytes), {
    headers: {
      "content-type": file.mime,
      "cache-control": "public, max-age=31536000, immutable",
    },
  });
}
