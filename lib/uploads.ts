import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { getDb } from "./db";
import { HttpError } from "./http";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const UPLOAD_EXTENSIONS = ["jpg", "png", "webp", "gif", "avif"] as const;
type UploadExtension = (typeof UPLOAD_EXTENSIONS)[number];

function ascii(bytes: Uint8Array, start: number, end: number) {
  return String.fromCharCode(...bytes.subarray(start, end));
}

// The file extension and MIME type come from the file bytes, not the client name.
function detectImage(bytes: Uint8Array): { ext: UploadExtension; mime: string } | null {
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  )
    return { ext: "png", mime: "image/png" };
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff)
    return { ext: "jpg", mime: "image/jpeg" };
  if (bytes.length >= 6) {
    const signature = ascii(bytes, 0, 6);
    if (signature === "GIF87a" || signature === "GIF89a") return { ext: "gif", mime: "image/gif" };
  }
  if (bytes.length >= 12) {
    if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP")
      return { ext: "webp", mime: "image/webp" };
    if (ascii(bytes, 4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(bytes, 8, 12)))
      return { ext: "avif", mime: "image/avif" };
  }
  return null;
}

function uploadsDirectory() {
  return resolve(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");
}

export type SavedUpload = {
  id: string;
  url: string;
  fileName: string;
  mimeType: string;
  size: number;
  createdAt: string;
};

export async function saveImageUpload(file: File, userId: string): Promise<SavedUpload> {
  if (file.size === 0) throw new HttpError(400, "Choose an image file.");
  if (file.size > MAX_UPLOAD_BYTES)
    throw new HttpError(413, "Image is too large. Use a file up to 5 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes.byteLength > MAX_UPLOAD_BYTES)
    throw new HttpError(413, "Image is too large. Use a file up to 5 MB.");
  const kind = detectImage(bytes);
  if (!kind) throw new HttpError(415, "Only JPG, PNG, WebP, GIF, and AVIF images are allowed.");

  const id = randomUUID();
  const fileName = `${id}.${kind.ext}`;
  const url = `/uploads/${fileName}`;
  const directory = uploadsDirectory();
  const target = resolve(directory, fileName);
  await mkdir(directory, { recursive: true });
  await writeFile(target, bytes, { flag: "wx", mode: 0o644 });

  const createdAt = new Date().toISOString();
  try {
    getDb()
      .prepare(
        "INSERT INTO uploads (id, fileName, path, mimeType, size, uploadedBy, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)",
      )
      .run(id, fileName, url, kind.mime, bytes.byteLength, userId, createdAt);
  } catch (error) {
    await unlink(target).catch(() => undefined);
    throw error;
  }
  return { id, url, fileName, mimeType: kind.mime, size: bytes.byteLength, createdAt };
}
