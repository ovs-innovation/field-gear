import type { Request, Response } from "express";
import { formatCurrency } from "@field-gear/shared";
import { Enquiry, Quotation, SiteSettings, generateReference } from "../models";
import { quotationCreateSchema } from "../validators";
import { generateQuotationPdf } from "../services/pdf.service";
import { sendMail } from "../services/email.service";
import type { AuthenticatedRequest } from "../middleware/auth";

export async function listAdminQuotations(req: Request, res: Response) {
  const status = String(req.query.status || "");
  const filter: Record<string, unknown> = {};
  if (status) filter.status = status;

  const items = await Quotation.find(filter)
    .populate("enquiryId", "reference companyOrTeamName sport")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  res.json({ items });
}

export async function getAdminQuotation(req: Request, res: Response) {
  const item = await Quotation.findById(req.params.id)
    .populate("enquiryId", "reference companyOrTeamName sport quantity")
    .lean();

  if (!item) {
    res.status(404).json({ error: "Quotation not found" });
    return;
  }
  res.json({ item });
}

export async function createAdminQuotation(req: AuthenticatedRequest, res: Response) {
  const parsed = quotationCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid quotation data." });
    return;
  }

  const data = parsed.data;
  const [enquiry, settings] = await Promise.all([
    Enquiry.findById(data.enquiryId),
    SiteSettings.findOne({ key: "default" }).lean(),
  ]);

  if (!enquiry) {
    res.status(404).json({ error: "Referenced enquiry not found." });
    return;
  }

  const computedLines = data.lineItems.map((item) => ({
    ...item,
    lineTotal: Number((item.unitPrice * item.quantity).toFixed(2)),
  }));
  const subtotal = computedLines.reduce((acc, i) => acc + i.lineTotal, 0);
  const additionalSum = data.additionalCharges.reduce((acc, c) => acc + c.amount, 0);
  const preTax = Math.max(0, subtotal + additionalSum + data.shippingCharge - data.discountAmount);
  const taxAmount = Number(((preTax * data.taxRate) / 100).toFixed(2));
  const totalAmount = Number((preTax + taxAmount).toFixed(2));

  let quotationReference = await generateReference("QT");
  while (await Quotation.exists({ quotationReference })) {
    quotationReference = await generateReference("QT");
  }

  const quotation = await Quotation.create({
    quotationReference,
    enquiryId: enquiry._id,
    customerId: enquiry.customerId,
    customerSnapshot: {
      fullName: enquiry.fullName,
      companyOrTeamName: enquiry.companyOrTeamName,
      email: enquiry.email,
      phone: enquiry.phone,
      country: enquiry.country,
    },
    lineItems: computedLines,
    additionalCharges: data.additionalCharges,
    discountAmount: data.discountAmount,
    shippingCharge: data.shippingCharge,
    taxRate: data.taxRate,
    taxAmount,
    subtotal,
    totalAmount,
    currency: data.currency,
    validityDate: new Date(data.validityDate),
    notes: data.notes,
    terms:
      data.terms ||
      settings?.businessInfo?.quoteTermsDefault ||
      "Quotation valid for 14 days.",
    businessInfoSnapshot: {
      legalName: settings?.businessInfo?.legalName || "Field Gear Sportswear",
      email: settings?.contact?.email || "",
      phone: settings?.contact?.phone || "",
      address: settings?.contact?.officeAddress || "",
      vatOrTaxId: settings?.businessInfo?.vatOrTaxId || "",
    },
    status: "Draft",
    history: [
      {
        action: "Created",
        detail: `Quotation ${quotationReference} generated for enquiry ${enquiry.reference}`,
        actor: req.adminSession?.name || "Admin",
        at: new Date(),
      },
    ],
    createdByAdminId: req.adminSession?.sub,
  });

  res.status(201).json({ item: quotation });
}

export async function updateAdminQuotation(req: AuthenticatedRequest, res: Response) {
  const quotation = await Quotation.findById(req.params.id);
  if (!quotation) {
    res.status(404).json({ error: "Quotation not found" });
    return;
  }

  if (req.body.status && req.body.status !== quotation.status) {
    const prev = quotation.status;
    quotation.status = req.body.status;
    quotation.history.push({
      action: "Status Updated",
      detail: `Changed from ${prev} to ${req.body.status}`,
      actor: req.adminSession?.name || "Admin",
      at: new Date(),
    });

    if (req.body.status === "Approved") {
      await Enquiry.findByIdAndUpdate(quotation.enquiryId, { $set: { status: "Approved" } });
    } else if (req.body.status === "Rejected") {
      await Enquiry.findByIdAndUpdate(quotation.enquiryId, { $set: { status: "Rejected" } });
    }
  }

  if (typeof req.body.notes === "string") quotation.notes = req.body.notes;
  if (typeof req.body.terms === "string") quotation.terms = req.body.terms;

  await quotation.save();
  res.json({ item: quotation });
}

export async function downloadAdminQuotationPdf(req: Request, res: Response) {
  const quotation = await Quotation.findById(req.params.id);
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

export async function sendAdminQuotation(req: AuthenticatedRequest, res: Response) {
  const quotation = await Quotation.findById(req.params.id);
  if (!quotation) {
    res.status(404).json({ error: "Quotation not found" });
    return;
  }

  const pdfBytes = await generateQuotationPdf(quotation);
  const recipient = quotation.customerSnapshot.email;

  const mailResult = await sendMail({
    to: recipient,
    subject: `Field Gear Custom Sportswear Quotation — ${quotation.quotationReference}`,
    html: `
      <div style="font-family: Arial, sans-serif; color: #0B0B0C; max-width: 600px;">
        <h2 style="color: #0B1F3A;">FIELD GEAR — CUSTOM QUOTATION</h2>
        <p>Dear ${quotation.customerSnapshot.fullName},</p>
        <p>Please find attached your custom teamwear quotation <strong>${quotation.quotationReference}</strong> for <strong>${quotation.customerSnapshot.companyOrTeamName}</strong>.</p>
        <p><strong>Total Quoted Amount:</strong> ${formatCurrency(quotation.totalAmount, quotation.currency)}<br/>
        <strong>Valid Until:</strong> ${new Date(quotation.validityDate).toLocaleDateString("en-GB")}</p>
        <p>No online payment is processed. Reply to this email or review inside your Field Gear account to confirm your artwork & order details.</p>
      </div>
    `,
    attachments: [
      {
        filename: `${quotation.quotationReference}.pdf`,
        content: pdfBytes,
        contentType: "application/pdf",
      },
    ],
  }).catch((err: Error) => ({
    configured: true,
    sent: false,
    message: err.message,
  }));

  quotation.status = "Sent";
  quotation.sentAt = new Date();
  quotation.sentToEmail = recipient;
  quotation.emailDeliveryStatus = mailResult.sent
    ? `Sent via SMTP (${mailResult.message})`
    : `Marked Sent — ${mailResult.message}`;

  quotation.history.push({
    action: "Sent",
    detail: quotation.emailDeliveryStatus,
    actor: req.adminSession?.name || "Admin",
    at: new Date(),
  });

  await quotation.save();
  await Enquiry.findByIdAndUpdate(quotation.enquiryId, {
    $set: { status: "Quotation Sent" },
  });

  res.json({ item: quotation, emailStatus: mailResult });
}
