import type { Request, Response } from "express";
import { Enquiry, Quotation, SavedDesign, TeamMember } from "../models";
import type { AuthenticatedRequest } from "../middleware/auth";

function csvCell(val: unknown): string {
  const str = String(val ?? "").replace(/"/g, '""');
  return `"${str}"`;
}

export async function listAdminEnquiries(req: Request, res: Response) {
  const q = String(req.query.q || "").trim();
  const status = String(req.query.status || "");
  const sport = String(req.query.sport || "");
  const country = String(req.query.country || "");
  const dateFrom = String(req.query.dateFrom || "");
  const dateTo = String(req.query.dateTo || "");

  const filter: Record<string, unknown> = {};
  if (q) {
    filter.$or = [
      { reference: { $regex: q, $options: "i" } },
      { fullName: { $regex: q, $options: "i" } },
      { companyOrTeamName: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
    ];
  }
  if (status) filter.status = status;
  if (sport) filter.sport = { $regex: `^${sport}$`, $options: "i" };
  if (country) filter.country = { $regex: country, $options: "i" };
  if (dateFrom || dateTo) {
    const createdAt: Record<string, Date> = {};
    if (dateFrom) createdAt.$gte = new Date(dateFrom);
    if (dateTo) {
      const end = new Date(dateTo);
      end.setHours(23, 59, 59, 999);
      createdAt.$lte = end;
    }
    filter.createdAt = createdAt;
  }

  const items = await Enquiry.find(filter)
    .populate("productId", "name slug")
    .populate("savedDesignId", "designCode title previewFrontUrl previewBackUrl")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  res.json({ items });
}

export async function getAdminEnquiry(req: Request, res: Response) {
  const enquiry = await Enquiry.findById(req.params.id)
    .populate("productId", "name slug productType price currency showPrice")
    .populate("customerId", "fullName email phone companyOrTeamName country")
    .lean();

  if (!enquiry) {
    res.status(404).json({ error: "Enquiry not found" });
    return;
  }

  const [savedDesign, linkedTeamMembers, quotations] = await Promise.all([
    enquiry.savedDesignId ? SavedDesign.findById(enquiry.savedDesignId).lean() : null,
    enquiry.teamId ? TeamMember.find({ teamId: enquiry.teamId }).sort({ sortOrder: 1 }).lean() : [],
    Quotation.find({ enquiryId: req.params.id }).sort({ createdAt: -1 }).lean(),
  ]);

  res.json({ enquiry, savedDesign, linkedTeamMembers, quotations });
}

export async function updateAdminEnquiry(req: AuthenticatedRequest, res: Response) {
  const enquiry = await Enquiry.findById(req.params.id);
  if (!enquiry) {
    res.status(404).json({ error: "Enquiry not found" });
    return;
  }

  if (req.body.status) {
    enquiry.status = req.body.status;
  }
  if (req.body.internalNote && String(req.body.internalNote).trim()) {
    enquiry.internalNotes.push({
      note: String(req.body.internalNote).trim(),
      authorName: req.adminSession?.name || "Admin",
      createdAt: new Date(),
    });
  }

  await enquiry.save();
  res.json({ item: enquiry });
}

export async function exportAdminEnquiryCsv(req: Request, res: Response) {
  const enquiry = await Enquiry.findById(req.params.id).lean();
  if (!enquiry) {
    res.status(404).json({ error: "Enquiry not found" });
    return;
  }

  const lines: string[] = [];
  lines.push(
    ["Reference", "Company / Team", "Contact Name", "Email", "Phone", "Country", "Sport", "Product", "Total Qty", "Status"]
      .map(csvCell)
      .join(",")
  );
  lines.push(
    [
      enquiry.reference,
      enquiry.companyOrTeamName,
      enquiry.fullName,
      enquiry.email,
      enquiry.phone,
      enquiry.country,
      enquiry.sport,
      enquiry.productName || "Custom Kit",
      enquiry.quantity,
      enquiry.status,
    ]
      .map(csvCell)
      .join(",")
  );
  lines.push("");
  lines.push(["Member Name", "Player Number", "Size", "Quantity"].map(csvCell).join(","));
  for (const m of enquiry.teamMembers || []) {
    lines.push([m.memberName, m.playerNumber || "", m.size, m.quantity].map(csvCell).join(","));
  }

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${enquiry.reference}-enquiry.csv"`);
  res.send(lines.join("\r\n"));
}
