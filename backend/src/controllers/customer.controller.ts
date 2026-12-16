import type { Request, Response } from "express";
import { z } from "zod";
import { Customer, Enquiry, Quotation, SavedDesign } from "../models";
import { customerLoginSchema, customerRegisterSchema } from "../validators";
import {
  CUSTOMER_COOKIE_NAME,
  generateResetToken,
  hashPassword,
  hashResetToken,
  signCustomerToken,
  verifyPassword,
} from "../services/auth.service";
import { generateQuotationPdf } from "../services/pdf.service";
import { sendMail } from "../services/email.service";
import { env } from "../config/env";
import type { AuthenticatedRequest } from "../middleware/auth";

export async function customerRegister(req: Request, res: Response) {
  const parsed = customerRegisterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid input." });
    return;
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await Customer.findOne({ email });
  if (existing && existing.isRegistered) {
    res.status(409).json({ error: "An account with this email already exists." });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  let customer;
  if (existing) {
    existing.fullName = parsed.data.fullName;
    existing.passwordHash = passwordHash;
    existing.isRegistered = true;
    existing.phone = parsed.data.phone || existing.phone;
    existing.companyOrTeamName = parsed.data.companyOrTeamName || existing.companyOrTeamName;
    existing.country = parsed.data.country || existing.country;
    existing.primarySport = parsed.data.primarySport || existing.primarySport;
    existing.lastLoginAt = new Date();
    customer = await existing.save();
  } else {
    customer = await Customer.create({
      fullName: parsed.data.fullName,
      email,
      passwordHash,
      isRegistered: true,
      phone: parsed.data.phone,
      companyOrTeamName: parsed.data.companyOrTeamName,
      country: parsed.data.country,
      primarySport: parsed.data.primarySport,
      isActive: true,
      lastLoginAt: new Date(),
    });
  }

  const token = await signCustomerToken({
    sub: String(customer._id),
    email: customer.email,
    fullName: customer.fullName,
  });

  res.cookie(CUSTOMER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.nodeEnv === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7 * 1000,
  });

  res.status(201).json({
    token,
    customer: {
      id: String(customer._id),
      fullName: customer.fullName,
      email: customer.email,
      companyOrTeamName: customer.companyOrTeamName,
    },
  });
}

export async function customerLogin(req: Request, res: Response) {
  const parsed = customerLoginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Email and password required." });
    return;
  }

  const customer = await Customer.findOne({
    email: parsed.data.email.toLowerCase(),
    isRegistered: true,
  }).select("+passwordHash");

  if (!customer || !customer.isActive || !customer.passwordHash) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  const valid = await verifyPassword(parsed.data.password, customer.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  customer.lastLoginAt = new Date();
  await customer.save();

  const token = await signCustomerToken({
    sub: String(customer._id),
    email: customer.email,
    fullName: customer.fullName,
  });

  res.cookie(CUSTOMER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.nodeEnv === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7 * 1000,
  });

  res.json({
    token,
    customer: {
      id: String(customer._id),
      fullName: customer.fullName,
      email: customer.email,
      companyOrTeamName: customer.companyOrTeamName,
    },
  });
}

export async function customerLogout(_req: Request, res: Response) {
  res.cookie(CUSTOMER_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  res.json({ success: true });
}

export async function customerMe(req: AuthenticatedRequest, res: Response) {
  if (!req.customerSession) {
    res.json({ customer: null });
    return;
  }
  const customer = await Customer.findById(req.customerSession.sub).lean();
  if (!customer || !customer.isActive) {
    res.json({ customer: null });
    return;
  }
  res.json({
    customer: {
      id: String(customer._id),
      fullName: customer.fullName,
      email: customer.email,
      phone: customer.phone,
      companyOrTeamName: customer.companyOrTeamName,
      country: customer.country,
      primarySport: customer.primarySport,
    },
  });
}

const reqSchema = z.object({ action: z.literal("request"), email: z.string().email() });
const confirmSchema = z.object({ action: z.literal("confirm"), token: z.string().min(10), newPassword: z.string().min(8) });

export async function customerResetPassword(req: Request, res: Response) {
  const body = req.body;
  if (body.action === "request") {
    const parsed = reqSchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({ error: "Valid email required." });
      return;
    }
    const customer = await Customer.findOne({
      email: parsed.data.email.toLowerCase(),
      isRegistered: true,
    });
    if (customer) {
      const { rawToken, tokenHash, expiresAt } = generateResetToken();
      customer.resetTokenHash = tokenHash;
      customer.resetTokenExpiresAt = expiresAt;
      await customer.save();

      const resetUrl = `${env.frontendUrl}/account?resetToken=${rawToken}`;
      await sendMail({
        to: customer.email,
        subject: "Field Gear Account Password Reset",
        html: `<p>Hello ${customer.fullName},</p><p>Reset your password here: <a href="${resetUrl}">${resetUrl}</a></p>`,
      }).catch(() => null);
    }
    res.json({
      success: true,
      message: "If an account exists for that email, reset instructions have been issued.",
    });
    return;
  }

  if (body.action === "confirm") {
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid token or password too short." });
      return;
    }
    const tokenHash = hashResetToken(parsed.data.token);
    const customer = await Customer.findOne({
      resetTokenHash: tokenHash,
      resetTokenExpiresAt: { $gt: new Date() },
    }).select("+passwordHash +resetTokenHash +resetTokenExpiresAt");

    if (!customer) {
      res.status(400).json({ error: "Reset link expired or invalid." });
      return;
    }
    customer.passwordHash = await hashPassword(parsed.data.newPassword);
    customer.resetTokenHash = undefined;
    customer.resetTokenExpiresAt = undefined;
    await customer.save();
    res.json({ success: true, message: "Password updated. You may now sign in." });
    return;
  }

  res.status(400).json({ error: "Invalid action" });
}

export async function getCustomerPortal(req: AuthenticatedRequest, res: Response) {
  const session = req.customerSession!;
  const [customer, savedDesigns, enquiries, quotations] = await Promise.all([
    Customer.findById(session.sub).lean(),
    SavedDesign.find({ customerId: session.sub }).sort({ createdAt: -1 }).lean(),
    Enquiry.find({ $or: [{ customerId: session.sub }, { email: session.email }] })
      .sort({ createdAt: -1 })
      .lean(),
    Quotation.find({
      $or: [{ customerId: session.sub }, { "customerSnapshot.email": session.email }],
      status: { $ne: "Draft" },
    })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  res.json({ customer, savedDesigns, enquiries, quotations });
}

export async function updateCustomerProfile(req: AuthenticatedRequest, res: Response) {
  const session = req.customerSession!;
  const updated = await Customer.findByIdAndUpdate(
    session.sub,
    {
      $set: {
        fullName: req.body.fullName,
        phone: req.body.phone,
        companyOrTeamName: req.body.companyOrTeamName,
        country: req.body.country,
        city: req.body.city,
        address: req.body.address,
        primarySport: req.body.primarySport,
      },
    },
    { new: true }
  );
  res.json({ customer: updated });
}

export async function decideCustomerQuotation(req: AuthenticatedRequest, res: Response) {
  const session = req.customerSession!;
  if (!req.body.quotationId || !["Approved", "Rejected"].includes(req.body.decision)) {
    res.status(400).json({ error: "Invalid quotation decision" });
    return;
  }

  const quotation = await Quotation.findOne({
    _id: req.body.quotationId,
    $or: [{ customerId: session.sub }, { "customerSnapshot.email": session.email }],
  });
  if (!quotation) {
    res.status(404).json({ error: "Quotation not found" });
    return;
  }

  quotation.status = req.body.decision;
  quotation.customerDecisionAt = new Date();
  quotation.customerDecisionNote = req.body.note || "";
  quotation.history.push({
    action: `Customer ${req.body.decision}`,
    detail: req.body.note || `Customer marked quotation ${req.body.decision}`,
    actor: session.fullName,
    at: new Date(),
  });
  await quotation.save();
  await Enquiry.findByIdAndUpdate(quotation.enquiryId, { $set: { status: req.body.decision } });

  res.json({ quotation });
}

export async function downloadCustomerQuotationPdf(req: AuthenticatedRequest, res: Response) {
  const session = req.customerSession!;
  const quotation = await Quotation.findOne({
    _id: req.params.id,
    $or: [{ customerId: session.sub }, { "customerSnapshot.email": session.email }],
    status: { $ne: "Draft" },
  });
  if (!quotation) {
    res.status(404).json({ error: "Quotation not found" });
    return;
  }

  const pdfBytes = await generateQuotationPdf(quotation);
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${quotation.quotationReference}.pdf"`
  );
  res.send(Buffer.from(pdfBytes));
}
