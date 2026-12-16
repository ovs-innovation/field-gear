import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { env } from "../config/env";

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
]);

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export interface UploadResult {
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  provider: "cloudinary" | "local";
  publicId?: string;
}

function verifyImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/svg+xml") {
    const head = buffer.subarray(0, 1024).toString("utf8").trim().toLowerCase();
    return head.includes("<svg");
  }
  return false;
}

function sanitizeSvgBuffer(buffer: Buffer): Buffer {
  let svg = buffer.toString("utf8");
  svg = svg.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "");
  svg = svg.replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, "");
  svg = svg.replace(/\son[a-z]+\s*=\s*(['"])[\s\S]*?\1/gi, "");
  svg = svg.replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, "");
  svg = svg.replace(/javascript\s*:/gi, "");
  return Buffer.from(svg, "utf8");
}

function extensionForMime(mimeType: string): string {
  switch (mimeType) {
    case "image/png":
      return ".png";
    case "image/jpeg":
      return ".jpg";
    case "image/webp":
      return ".webp";
    case "image/svg+xml":
      return ".svg";
    default:
      return ".bin";
  }
}

export function getLocalStorageDir(): string {
  return env.storageRoot;
}

export async function saveUploadedMedia(options: {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  folder?: string;
}): Promise<UploadResult> {
  const { originalName, mimeType, folder = "general" } = options;
  let buffer = options.buffer;

  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new Error("Unsupported file type. Allowed formats: PNG, JPG, WEBP, SVG.");
  }

  if (buffer.length === 0 || buffer.length > MAX_UPLOAD_BYTES) {
    throw new Error("File size must be between 1 byte and 5 MB.");
  }

  if (!verifyImageMagicBytes(buffer, mimeType)) {
    throw new Error("File content does not match declared image format.");
  }

  if (mimeType === "image/svg+xml") {
    buffer = sanitizeSvgBuffer(buffer);
    if (!buffer.toString("utf8").toLowerCase().includes("<svg")) {
      throw new Error("Invalid SVG file.");
    }
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "general";
  const ext = extensionForMime(mimeType);
  const uniqueName = `${safeFolder}-${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;

  const useCloudinary =
    process.env.MEDIA_STORAGE_PROVIDER === "cloudinary" &&
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET;

  if (useCloudinary) {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME!;
    const apiKey = process.env.CLOUDINARY_API_KEY!;
    const apiSecret = process.env.CLOUDINARY_API_SECRET!;
    const baseFolder = process.env.CLOUDINARY_FOLDER || "field-gear";
    const fullFolder = `${baseFolder}/${safeFolder}`;
    const timestamp = Math.floor(Date.now() / 1000);
    const publicId = uniqueName.replace(/\.[^.]+$/, "");

    const signaturePayload = `folder=${fullFolder}&public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto
      .createHash("sha1")
      .update(signaturePayload)
      .digest("hex");

    const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;
    const form = new FormData();
    form.append("file", dataUri);
    form.append("api_key", apiKey);
    form.append("timestamp", String(timestamp));
    form.append("folder", fullFolder);
    form.append("public_id", publicId);
    form.append("signature", signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: "POST", body: form }
    );

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Cloud upload failed: ${errText}`);
    }

    const json = (await res.json()) as { secure_url: string; public_id: string };
    return {
      filename: uniqueName,
      originalName,
      mimeType,
      sizeBytes: buffer.length,
      url: json.secure_url,
      provider: "cloudinary",
      publicId: json.public_id,
    };
  }

  const dir = getLocalStorageDir();
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, uniqueName), buffer);

  return {
    filename: uniqueName,
    originalName,
    mimeType,
    sizeBytes: buffer.length,
    url: `/api/media/${uniqueName}`,
    provider: "local",
  };
}
