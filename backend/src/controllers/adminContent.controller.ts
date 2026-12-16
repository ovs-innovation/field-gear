import type { Request, Response } from "express";
import { z } from "zod";
import {
  AdminUser,
  ContactEnquiry,
  Customer,
  Enquiry,
  HomepageSection,
  NewsletterSubscriber,
  Quotation,
  SavedDesign,
  SiteSettings,
  Team,
  TeamMember,
} from "../models";
import { hashPassword } from "../services/auth.service";

export async function listHomepageSections(_req: Request, res: Response) {
  const items = await HomepageSection.find().sort({ sortOrder: 1 }).lean();
  res.json({ items });
}

export async function updateHomepageSection(req: Request, res: Response) {
  const updated = await HomepageSection.findOneAndUpdate(
    { key: req.params.key },
    { $set: req.body },
    { new: true }
  );
  if (!updated) {
    res.status(404).json({ error: "Section not found" });
    return;
  }
  res.json({ item: updated });
}

export async function getSiteSettings(_req: Request, res: Response) {
  const [settings, subscribersCount] = await Promise.all([
    SiteSettings.findOne({ key: "default" }).lean(),
    NewsletterSubscriber.countDocuments({ isSubscribed: true }),
  ]);
  res.json({ settings, subscribersCount });
}

export async function updateSiteSettings(req: Request, res: Response) {
  const settings = await SiteSettings.findOneAndUpdate(
    { key: "default" },
    { $set: req.body },
    { new: true, upsert: true }
  );
  res.json({ settings });
}

export async function listAdminUsers(_req: Request, res: Response) {
  const items = await AdminUser.find().sort({ createdAt: -1 }).lean();
  res.json({ items });
}

const createAdminSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(["super_admin", "admin", "sales_manager", "designer"]),
});

export async function createAdminUser(req: Request, res: Response) {
  const parsed = createAdminSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message || "Invalid input" });
    return;
  }
  const existing = await AdminUser.findOne({ email: parsed.data.email.toLowerCase() });
  if (existing) {
    res.status(409).json({ error: "An admin with that email already exists." });
    return;
  }
  const created = await AdminUser.create({
    name: parsed.data.name,
    email: parsed.data.email.toLowerCase(),
    passwordHash: await hashPassword(parsed.data.password),
    role: parsed.data.role,
    isActive: true,
  });
  res.status(201).json({
    item: {
      _id: created._id,
      name: created.name,
      email: created.email,
      role: created.role,
      isActive: created.isActive,
    },
  });
}

export async function listAdminCustomers(req: Request, res: Response) {
  const q = String(req.query.q || "").trim();
  const country = String(req.query.country || "");

  const filter: Record<string, unknown> = {};
  if (q) {
    filter.$or = [
      { fullName: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { companyOrTeamName: { $regex: q, $options: "i" } },
    ];
  }
  if (country) filter.country = country;

  const customers = await Customer.find(filter).sort({ createdAt: -1 }).limit(100).lean();
  const ids = customers.map((c) => c._id);

  const [enquiryCounts, designCounts] = await Promise.all([
    Enquiry.aggregate([
      { $match: { customerId: { $in: ids } } },
      { $group: { _id: "$customerId", count: { $sum: 1 } } },
    ]),
    SavedDesign.aggregate([
      { $match: { customerId: { $in: ids } } },
      { $group: { _id: "$customerId", count: { $sum: 1 } } },
    ]),
  ]);

  const enqMap = new Map(enquiryCounts.map((e) => [String(e._id), e.count]));
  const desMap = new Map(designCounts.map((d) => [String(d._id), d.count]));

  res.json({
    items: customers.map((c) => ({
      ...c,
      enquiriesCount: enqMap.get(String(c._id)) || 0,
      savedDesignsCount: desMap.get(String(c._id)) || 0,
    })),
  });
}

export async function getAdminCustomerDetail(req: Request, res: Response) {
  const [customer, enquiries, designs, quotations] = await Promise.all([
    Customer.findById(req.params.id).lean(),
    Enquiry.find({ customerId: req.params.id }).sort({ createdAt: -1 }).lean(),
    SavedDesign.find({ customerId: req.params.id }).sort({ createdAt: -1 }).lean(),
    Quotation.find({ customerId: req.params.id }).sort({ createdAt: -1 }).lean(),
  ]);
  if (!customer) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  res.json({ customer, enquiries, designs, quotations });
}

export async function updateAdminCustomer(req: Request, res: Response) {
  const body = { ...req.body };
  delete body.passwordHash;
  const item = await Customer.findByIdAndUpdate(req.params.id, { $set: body }, { new: true });
  if (!item) {
    res.status(404).json({ error: "Customer not found" });
    return;
  }
  res.json({ item });
}

export async function listAdminTeams(req: Request, res: Response) {
  const q = String(req.query.q || "").trim();
  const filter: Record<string, unknown> = {};
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: "i" } },
      { clubOrCompany: { $regex: q, $options: "i" } },
      { sportName: { $regex: q, $options: "i" } },
    ];
  }

  const teams = await Team.find(filter)
    .populate("savedDesignId", "designCode title previewFrontUrl")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  const teamIds = teams.map((t) => t._id);
  const members = await TeamMember.find({ teamId: { $in: teamIds } })
    .sort({ sortOrder: 1 })
    .lean();

  const membersByTeam = new Map<string, typeof members>();
  for (const m of members) {
    const k = String(m.teamId);
    const list = membersByTeam.get(k) || [];
    list.push(m);
    membersByTeam.set(k, list);
  }

  res.json({
    items: teams.map((t) => ({
      ...t,
      members: membersByTeam.get(String(t._id)) || [],
    })),
  });
}

export async function deleteAdminTeam(req: Request, res: Response) {
  await Team.findByIdAndDelete(req.params.id);
  await TeamMember.deleteMany({ teamId: req.params.id });
  res.json({ success: true });
}

export async function listContactEnquiries(req: Request, res: Response) {
  const q = String(req.query.q || "").trim();
  const status = String(req.query.status || "");
  const enquiryType = String(req.query.enquiryType || "");

  const filter: Record<string, unknown> = {};
  if (q) {
    filter.$or = [
      { reference: { $regex: q, $options: "i" } },
      { fullName: { $regex: q, $options: "i" } },
      { email: { $regex: q, $options: "i" } },
      { companyOrClub: { $regex: q, $options: "i" } },
      { subject: { $regex: q, $options: "i" } },
    ];
  }
  if (status) filter.status = status;
  if (enquiryType) filter.enquiryType = enquiryType;

  const items = await ContactEnquiry.find(filter)
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();
  res.json({ items });
}
