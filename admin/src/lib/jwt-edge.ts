export const ADMIN_COOKIE_NAME = "fg_admin_session";

function base64UrlToUint8Array(base64Url: string): Uint8Array {
  const padding = "=".repeat((4 - (base64Url.length % 4)) % 4);
  const base64 = (base64Url + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    bytes[i] = raw.charCodeAt(i);
  }
  return bytes;
}

export function hasEdgeAdminSecret(): boolean {
  const secret = process.env.ADMIN_JWT_SECRET;
  return Boolean(secret && secret.length >= 16);
}

function getAdminSecretBytes(): Uint8Array | null {
  const secret = process.env.ADMIN_JWT_SECRET;
  if (!secret || secret.length < 16) {
    return null;
  }
  return new TextEncoder().encode(secret);
}

export async function verifyAdminTokenEdge(
  token: string
): Promise<{ sub: string; role: string; type: string } | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerB64, payloadB64, sigB64] = parts;

    const secretBytes = getAdminSecretBytes();
    if (!secretBytes) return null;

    const key = await crypto.subtle.importKey(
      "raw",
      secretBytes.buffer as ArrayBuffer,
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["verify"]
    );

    const dataBytes = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
    const sigBytes = base64UrlToUint8Array(sigB64);

    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sigBytes.buffer as ArrayBuffer,
      dataBytes.buffer as ArrayBuffer
    );
    if (!valid) return null;

    const payloadJson = new TextDecoder().decode(base64UrlToUint8Array(payloadB64));
    const payload = JSON.parse(payloadJson) as {
      sub?: string;
      role?: string;
      type?: string;
      exp?: number;
    };

    if (
      payload.type !== "admin" ||
      !payload.sub ||
      (payload.exp && payload.exp * 1000 < Date.now())
    ) {
      return null;
    }

    return { sub: payload.sub, role: payload.role || "admin", type: payload.type };
  } catch {
    return null;
  }
}
