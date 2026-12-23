import { randomUUID } from "node:crypto";
import { requireAdmin } from "@/lib/admin-auth";
import { sql } from "@/lib/db";

const MAX_BYTES = 1_500_000;

function detectMime(bytes: Uint8Array): string | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (
    bytes.length > 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    bytes.length > 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

export async function POST(request: Request) {
  const denied = await requireAdmin(request);
  if (denied) return denied;

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  if (file.size < 24 || file.size > MAX_BYTES) {
    return Response.json({ error: "Use a JPG, PNG or WebP image under 1.5 MB." }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = detectMime(bytes);
  if (!mime) return Response.json({ error: "Use a JPG, PNG or WebP image." }, { status: 400 });

  const id = randomUUID();
  await sql("insert into media (id, mime, bytes) values ($1, $2, $3)", [id, mime, Buffer.from(bytes)]);
  return Response.json({ path: `/api/media/${id}` });
}
