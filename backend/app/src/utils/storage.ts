import { existsSync, mkdirSync } from "node:fs";

/**
 * Almacenamiento de archivos (fotos de perfil, imágenes y videos de inmuebles).
 *
 * - Si SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY están definidos, sube los
 *   archivos a Supabase Storage y devuelve una URL pública.
 * - En caso contrario (desarrollo local), guarda en ./uploads y devuelve la
 *   ruta relativa /public/... servida por @elysiajs/static.
 *
 * En Render el filesystem es efímero, por lo que en producción SIEMPRE se debe
 * configurar Supabase Storage.
 */

const SUPABASE_URL = (process.env.SUPABASE_URL || "").replace(/\/$/, "");
const SERVICE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SERVICE_KEY ||
  "";
const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || "uniroom";

let bucketReady = false;

export function isStorageConfigured(): boolean {
  return Boolean(SUPABASE_URL && SERVICE_KEY);
}

function authHeaders(): Record<string, string> {
  return {
    Authorization: `Bearer ${SERVICE_KEY}`,
    apikey: SERVICE_KEY,
  };
}

async function ensureBucket(): Promise<void> {
  if (bucketReady) return;

  // Crear el bucket si no existe (se ignora el error si ya existe).
  await fetch(`${SUPABASE_URL}/storage/v1/bucket`, {
    method: "POST",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true }),
  }).catch(() => undefined);

  // Asegurar que el bucket sea público para poder servir las URLs.
  await fetch(`${SUPABASE_URL}/storage/v1/bucket/${BUCKET}`, {
    method: "PUT",
    headers: { ...authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ public: true }),
  }).catch(() => undefined);

  bucketReady = true;
}

/**
 * Guarda un archivo. `folder` puede ser "" (raíz) o "houses".
 * Devuelve la URL pública (Supabase) o la ruta /public/... (local).
 */
export async function saveUpload(
  file: Blob & { name?: string; type?: string },
  folder: string,
  fileName: string
): Promise<string> {
  const contentType = file.type || "application/octet-stream";
  const objectPath = folder ? `${folder}/${fileName}` : fileName;

  if (isStorageConfigured()) {
    await ensureBucket();

    const arrayBuffer = await file.arrayBuffer();
    const res = await fetch(
      `${SUPABASE_URL}/storage/v1/object/${BUCKET}/${objectPath}`,
      {
        method: "POST",
        headers: {
          ...authHeaders(),
          "Content-Type": contentType,
          "x-upsert": "true",
        },
        body: arrayBuffer,
      }
    );

    if (!res.ok) {
      const detalle = await res.text().catch(() => "");
      throw new Error(`Supabase Storage (${res.status}): ${detalle}`);
    }

    return `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${objectPath}`;
  }

  // Fallback: disco local (solo para desarrollo).
  const dir = folder ? `./uploads/${folder}` : "./uploads";
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
  const destination = `${dir}/${fileName}`;
  await Bun.write(destination, file);

  return folder ? `/public/${folder}/${fileName}` : `/public/${fileName}`;
}
