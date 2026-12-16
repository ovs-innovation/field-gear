import bcrypt from "bcryptjs";
import crypto from "crypto";
import type { AdminRole } from "@field-gear/shared";
import { env } from "../config/env";

export const ADMIN_COOKIE_NAME = "fg_admin_session";
export const CUSTOMER_COOKIE_NAME = "fg_customer_session";

export interface AdminTokenPayload {
  sub: string;
  email: string;
  name: string;
  role: AdminRole;
  type: "admin";
}

export interface CustomerTokenPayload {
  sub: string;
  email: string;
  fullName: string;
  type: "customer";
}

function getSecretString(kind: "admin" | "customer"): string {
  return kind === "admin" ? env.adminJwtSecret : env.customerJwtSecret;
}

function toBase64Url(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function fromBase64Url(input: string): Buffer {
  const padded = input + "=".repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, "+").replace(/_/g, "/"), "base64");
}

function signHs256Jwt(
  payload: Record<string, unknown>,
  secret: string,
  ttlSeconds: number
): string {
  const now = Math.floor(Date.now() / 1000);
  const headerPart = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payloadPart = toBase64Url(
    JSON.stringify({ ...payload, iat: now, exp: now + ttlSeconds })
  );
  const signingInput = `${headerPart}.${payloadPart}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(signingInput)
    .digest();
  return `${signingInput}.${toBase64Url(sig)}`;
}

function verifyHs256Jwt<T extends object>(
  token: string,
  secret: string
): T | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const [headerPart, payloadPart, sigPart] = parts;
    const header = JSON.parse(fromBase64Url(headerPart).toString("utf8")) as {
      alg?: string;
    };
    if (header.alg !== "HS256") return null;

    const expectedSig = crypto
      .createHmac("sha256", secret)
      .update(`${headerPart}.${payloadPart}`)
      .digest();
    const providedSig = fromBase64Url(sigPart);
    if (expectedSig.length !== providedSig.length) return null;
    if (!crypto.timingSafeEqual(expectedSig, providedSig)) return null;

    const payload = JSON.parse(
      fromBase64Url(payloadPart).toString("utf8")
    ) as T & { exp?: number };
    if (typeof payload.exp === "number" && payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateResetToken(): {
  rawToken: string;
  tokenHash: string;
  expiresAt: Date;
} {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  return { rawToken, tokenHash, expiresAt };
}

export function hashResetToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export async function signAdminToken(
  payload: Omit<AdminTokenPayload, "type">
): Promise<string> {
  return signHs256Jwt(
    { ...payload, type: "admin" },
    getSecretString("admin"),
    60 * 60 * 12
  );
}

export async function verifyAdminToken(
  token: string
): Promise<AdminTokenPayload | null> {
  const payload = verifyHs256Jwt<AdminTokenPayload>(token, getSecretString("admin"));
  if (!payload || payload.type !== "admin" || !payload.sub) return null;
  return payload;
}

export async function signCustomerToken(
  payload: Omit<CustomerTokenPayload, "type">
): Promise<string> {
  return signHs256Jwt(
    { ...payload, type: "customer" },
    getSecretString("customer"),
    60 * 60 * 24 * 7
  );
}

export async function verifyCustomerToken(
  token: string
): Promise<CustomerTokenPayload | null> {
  const payload = verifyHs256Jwt<CustomerTokenPayload>(
    token,
    getSecretString("customer")
  );
  if (!payload || payload.type !== "customer" || !payload.sub) return null;
  return payload;
}
