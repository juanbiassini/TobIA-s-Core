import { uploadFile } from "@/lib/storage";
import { requireApiUser } from "@/lib/session";

const MAX_SIZE_BYTES = 6 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
]);

export async function POST(req: Request) {
  const session = await requireApiUser();
  if (!session) return Response.json({ error: "No autorizado" }, { status: 401 });

  const formData = await req.formData().catch(() => null);
  if (!formData) return Response.json({ error: "Formulario inválido" }, { status: 400 });

  const file = formData.get("file");
  const folderRaw = String(formData.get("folder") ?? "evidences");
  const folder = folderRaw === "avatars" || folderRaw === "cvs" ? folderRaw : "evidences";

  if (!(file instanceof File)) {
    return Response.json({ error: "No se recibió ningún archivo." }, { status: 400 });
  }
  if (file.size > MAX_SIZE_BYTES) {
    return Response.json({ error: "El archivo supera el límite de 6 MB." }, { status: 400 });
  }
  if (file.type && !ALLOWED_MIME.has(file.type)) {
    return Response.json({ error: "Formato no permitido. Usá PNG, JPG, WEBP, GIF, PDF o DOCX." }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const uploaded = await uploadFile({
    buffer,
    filename: file.name,
    contentType: file.type || "application/octet-stream",
    folder,
  });

  return Response.json(uploaded);
}
