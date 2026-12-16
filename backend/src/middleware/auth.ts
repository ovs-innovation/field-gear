import type { NextFunction, Request, Response } from "express";
import type { AdminRole } from "@field-gear/shared";
import {
  ADMIN_COOKIE_NAME,
  CUSTOMER_COOKIE_NAME,
  verifyAdminToken,
  verifyCustomerToken,
  type AdminTokenPayload,
  type CustomerTokenPayload,
} from "../services/auth.service";

export interface AuthenticatedRequest extends Request {
  adminSession?: AdminTokenPayload;
  customerSession?: CustomerTokenPayload;
}

function extractToken(req: Request, cookieName: string): string | null {
  const cookieVal = req.cookies?.[cookieName];
  if (cookieVal) return String(cookieVal);

  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return null;
}

export function requireAdmin(
  allowedRoles: AdminRole[] = ["super_admin", "admin", "sales_manager", "designer"]
) {
  return async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    const token = extractToken(req, ADMIN_COOKIE_NAME);
    const session = token ? await verifyAdminToken(token) : null;
    if (!session || !allowedRoles.includes(session.role)) {
      res.status(401).json({ error: "Admin authentication required." });
      return;
    }
    req.adminSession = session;
    next();
  };
}

export async function requireCustomer(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const token = extractToken(req, CUSTOMER_COOKIE_NAME);
  const session = token ? await verifyCustomerToken(token) : null;
  if (!session) {
    res.status(401).json({ error: "Customer authentication required." });
    return;
  }
  req.customerSession = session;
  next();
}

export async function optionalCustomer(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  const token = extractToken(req, CUSTOMER_COOKIE_NAME);
  const session = token ? await verifyCustomerToken(token) : null;
  if (session) {
    req.customerSession = session;
  }
  next();
}
