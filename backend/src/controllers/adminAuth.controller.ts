import type { Request, Response } from "express";
import { z } from "zod";
import { adminLoginSchema } from "../validators";
import { AdminUser } from "../models";
import {
  ADMIN_COOKIE_NAME,
  generateResetToken,
  hashPassword,
  hashResetToken,
  signAdminToken,
  verifyPassword,
} from "../services/auth.service";
import { sendMail } from "../services/email.service";
import { env } from "../config/env";
import type { AuthenticatedRequest } from "../middleware/auth";

export async function adminLogin(req: Request, res: Response) {
  const parsed = adminLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid credentials." });
    return;
  }

  const admin = await AdminUser.findOne({
    email: parsed.data.email.toLowerCase(),
  }).select("+passwordHash");

  if (!admin || !admin.isActive) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const isValid = await verifyPassword(parsed.data.password, admin.passwordHash);
  if (!isValid) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  admin.lastLoginAt = new Date();
  await admin.save();

  const token = await signAdminToken({
    sub: String(admin._id),
    email: admin.email,
    name: admin.name,
    role: admin.role,
  });

  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.nodeEnv === "production",
    path: "/",
    maxAge: 60 * 60 * 12 * 1000,
  });

  res.json({
    token,
    admin: {
      id: String(admin._id),
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  });
}

export async function adminLogout(_req: Request, res: Response) {
  res.cookie(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  res.json({ success: true });
}

export async function adminMe(req: AuthenticatedRequest, res: Response) {
  const session = req.adminSession;
  if (!session) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const admin = await AdminUser.findById(session.sub).lean();
  if (!admin || !admin.isActive) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  res.json({
    admin: {
      id: String(admin._id),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      lastLoginAt: admin.lastLoginAt,
    },
  });
}

const requestResetSchema = z.object({ action: z.literal("request"), email: z.string().email() });
const confirmResetSchema = z.object({ action: z.literal("confirm"), token: z.string().min(10), newPassword: z.string().min(8) });
const changePasswordSchema = z.object({ action: z.literal("change"), currentPassword: z.string().min(1), newPassword: z.string().min(8) });

export async function adminResetPassword(req: AuthenticatedRequest, res: Response) {
  const body = req.body;

  if (body.action === "change") {
    if (!req.adminSession) {
      res.status(401).json({ error: "Unauthorized" });
      return;
    }
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid input" });
      return;
    }
    const admin = await AdminUser.findById(req.adminSession.sub).select("+passwordHash");
    if (!admin) {
      res.status(404).json({ error: "Admin not found" });
      return;
    }
    const valid = await verifyPassword(parsed.data.currentPassword, admin.passwordHash);
    if (!valid) {
      res.status(400).json({ error: "Current password is incorrect." });
      return;
    }
    admin.passwordHash = await hashPassword(parsed.data.newPassword);
    await admin.save();
    res.json({ success: true, message: "Password updated successfully." });
    return;
  }

  if (body.action === "request") {
    const parsed = requestResetSchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({ error: "Valid email is required." });
      return;
    }
    const admin = await AdminUser.findOne({ email: parsed.data.email.toLowerCase() });
    if (admin && admin.isActive) {
      const { rawToken, tokenHash, expiresAt } = generateResetToken();
      admin.resetTokenHash = tokenHash;
      admin.resetTokenExpiresAt = expiresAt;
      await admin.save();

      const resetUrl = `${env.adminUrl}/reset-password?token=${rawToken}`;
      await sendMail({
        to: admin.email,
        subject: "Field Gear Admin Password Reset",
        html: `<p>Hello ${admin.name},</p><p>Reset your password here (valid 1 hour): <a href="${resetUrl}">${resetUrl}</a></p>`,
      }).catch(() => null);
    }
    res.json({
      success: true,
      message: "If an active admin matches that email, reset instructions have been issued.",
    });
    return;
  }

  if (body.action === "confirm") {
    const parsed = confirmResetSchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid reset request." });
      return;
    }
    const tokenHash = hashResetToken(parsed.data.token);
    const admin = await AdminUser.findOne({
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: { $gt: new Date() },
    }).select("+passwordHash +resetTokenHash +resetTokenExpiresAt");

    if (!admin) {
      res.status(400).json({ error: "Reset token is invalid or expired." });
      return;
    }
    admin.passwordHash = await hashPassword(parsed.data.newPassword);
    admin.resetTokenHash = undefined;
    admin.resetTokenExpiresAt = undefined;
    await admin.save();
    res.json({ success: true, message: "Admin password reset successfully. You may now sign in." });
    return;
  }

  res.status(400).json({ error: "Invalid action." });
}
