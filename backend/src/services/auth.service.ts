import bcrypt from "bcryptjs";
import crypto from "crypto";
import { SignJWT, jwtVerify } from "jose";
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

function getSecretBytes(kind: "admin" | "customer"): Uint8Array {
  const secret = kind === "admin" ? env.adminJwtSecret : env.customerJwtSecret;
  return new TextEncoder().encode(secret);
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
  return new SignJWT({ ...payload, type: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getSecretBytes("admin"));
}

export async function verifyAdminToken(
  token: string
): Promise<AdminTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretBytes("admin"));
    if (payload.type !== "admin" || !payload.sub) return null;
    return payload as unknown as AdminTokenPayload;
  } catch {
    return null;
  }
}

export async function signCustomerToken(
  payload: Omit<CustomerTokenPayload, "type">
): Promise<string> {
  return new SignJWT({ ...payload, type: "customer" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretBytes("customer"));
}

export async function verifyCustomerToken(
  token: string
): Promise<CustomerTokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretBytes("customer"));
    if (payload.type !== "customer" || !payload.sub) return null;
    return payload as unknown as CustomerTokenPayload;
  } catch {
    return null;
  }
}
