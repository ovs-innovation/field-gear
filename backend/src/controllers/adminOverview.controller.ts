import type { Request, Response } from "express";
import {
  Category,
  ContactEnquiry,
  Customer,
  Enquiry,
  Product,
  Quotation,
  Sport,
} from "../models";

export async function getAdminOverview(_req: Request, res: Response) {
  const [
    totalPublishedProducts,
    totalProducts,
    totalCategories,
    totalSports,
    totalCustomers,
    totalEnquiries,
    newEnquiries,
    underReviewEnquiries,
    quotationsSent,
    completedEnquiries,
    pendingContactEnquiries,
    recentEnquiries,
    recentCustomers,
    enquiriesBySport,
    enquiriesByStatus,
  ] = await Promise.all([
    Product.countDocuments({ isPublished: true }),
    Product.countDocuments(),
    Category.countDocuments(),
    Sport.countDocuments(),
    Customer.countDocuments(),
    Enquiry.countDocuments(),
    Enquiry.countDocuments({ status: "New" }),
    Enquiry.countDocuments({ status: "Under Review" }),
    Quotation.countDocuments({ status: { $in: ["Sent", "Approved"] } }),
    Enquiry.countDocuments({ status: "Completed" }),
    ContactEnquiry.countDocuments({ status: "New" }),
    Enquiry.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .select("reference fullName companyOrTeamName sport country quantity status createdAt")
      .lean(),
    Customer.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .select("fullName email companyOrTeamName country isRegistered createdAt")
      .lean(),
    Enquiry.aggregate([
      { $group: { _id: "$sport", count: { $sum: 1 }, totalQty: { $sum: "$quantity" } } },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]),
    Enquiry.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
  ]);

  res.json({
    stats: {
      totalPublishedProducts,
      totalProducts,
      totalCategories,
      totalSports,
      totalCustomers,
      totalEnquiries,
      newEnquiries,
      underReviewEnquiries,
      quotationsSent,
      completedEnquiries,
      pendingContactEnquiries,
    },
    recentEnquiries: recentEnquiries.map((e) => ({
      id: String(e._id),
      reference: e.reference,
      fullName: e.fullName,
      companyOrTeamName: e.companyOrTeamName,
      sport: e.sport,
      country: e.country,
      quantity: e.quantity,
      status: e.status,
      createdAt: e.createdAt,
    })),
    recentCustomers: recentCustomers.map((c) => ({
      id: String(c._id),
      fullName: c.fullName,
      email: c.email,
      companyOrTeamName: c.companyOrTeamName,
      country: c.country,
      isRegistered: c.isRegistered,
      createdAt: c.createdAt,
    })),
    charts: {
      enquiriesBySport: enquiriesBySport.map((row) => ({
        sport: row._id || "Unspecified",
        count: row.count,
        totalQty: row.totalQty,
      })),
      enquiriesByStatus: enquiriesByStatus.map((row) => ({
        status: row._id,
        count: row.count,
      })),
    },
  });
}

export async function getAdminNotifications(_req: Request, res: Response) {
  const [newEnquiries, newContacts, draftQuotationsCount] = await Promise.all([
    Enquiry.find({ status: "New" })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("reference companyOrTeamName sport createdAt")
      .lean(),
    ContactEnquiry.find({ status: "New" })
      .sort({ createdAt: -1 })
      .limit(5)
      .select("reference fullName subject createdAt")
      .lean(),
    Quotation.countDocuments({ status: "Draft" }),
  ]);

  res.json({
    unreadCount: newEnquiries.length + newContacts.length,
    newEnquiries,
    newContacts,
    draftQuotationsCount,
  });
}
