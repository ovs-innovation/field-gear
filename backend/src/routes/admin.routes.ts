import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { requireAdmin } from "../middleware/auth";
import { rateLimit } from "../middleware/rateLimit";
import { uploadSingleImage } from "../uploads/upload.middleware";
import { buildCrudController } from "../utils/crud-factory";
import {
  Category,
  ContactEnquiry,
  DesignElement,
  DesignTemplate,
  GalleryImage,
  NavigationItem,
  Partner,
  ProductVariant,
  Sport,
  TechnicalPartner,
  Testimonial,
} from "../models";
import {
  adminLogin,
  adminLogout,
  adminMe,
  adminResetPassword,
} from "../controllers/adminAuth.controller";
import {
  getAdminNotifications,
  getAdminOverview,
} from "../controllers/adminOverview.controller";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProduct,
  listAdminProducts,
  updateAdminProduct,
  uploadAdminMedia,
} from "../controllers/adminProducts.controller";
import {
  exportAdminEnquiryCsv,
  getAdminEnquiry,
  listAdminEnquiries,
  updateAdminEnquiry,
} from "../controllers/adminEnquiries.controller";
import {
  createAdminQuotation,
  downloadAdminQuotationPdf,
  getAdminQuotation,
  listAdminQuotations,
  sendAdminQuotation,
  updateAdminQuotation,
} from "../controllers/adminQuotations.controller";
import {
  createAdminUser,
  deleteAdminTeam,
  getAdminCustomerDetail,
  getSiteSettings,
  listAdminCustomers,
  listAdminTeams,
  listAdminUsers,
  listContactEnquiries,
  listHomepageSections,
  updateAdminCustomer,
  updateHomepageSection,
  updateSiteSettings,
} from "../controllers/adminContent.controller";

const router = Router();

// Public Admin Auth Endpoints
router.post("/auth/login", rateLimit("admin-login", 15, 15 * 60 * 1000), asyncHandler(adminLogin));
router.post("/auth/logout", asyncHandler(adminLogout));
router.get("/auth/me", requireAdmin(), asyncHandler(adminMe));
router.post("/auth/reset-password", rateLimit("admin-reset", 10, 15 * 60 * 1000), asyncHandler(adminResetPassword));

// Authenticated Admin Endpoints
router.use(requireAdmin());

router.get("/overview", asyncHandler(getAdminOverview));
router.get("/notifications", asyncHandler(getAdminNotifications));

// Upload
router.post("/upload", uploadSingleImage, asyncHandler(uploadAdminMedia));

// Products
router.get("/products", asyncHandler(listAdminProducts));
router.get("/products/:id", asyncHandler(getAdminProduct));
router.post("/products", requireAdmin(["super_admin", "admin", "designer"]), asyncHandler(createAdminProduct));
router.patch("/products/:id", requireAdmin(["super_admin", "admin", "designer"]), asyncHandler(updateAdminProduct));
router.delete("/products/:id", requireAdmin(["super_admin", "admin"]), asyncHandler(deleteAdminProduct));

// Enquiries
router.get("/enquiries", asyncHandler(listAdminEnquiries));
router.get("/enquiries/:id", asyncHandler(getAdminEnquiry));
router.patch("/enquiries/:id", asyncHandler(updateAdminEnquiry));
router.get("/enquiries/:id/export", asyncHandler(exportAdminEnquiryCsv));

// Quotations
router.get("/quotations", asyncHandler(listAdminQuotations));
router.get("/quotations/:id", asyncHandler(getAdminQuotation));
router.post("/quotations", requireAdmin(["super_admin", "admin", "sales_manager"]), asyncHandler(createAdminQuotation));
router.patch("/quotations/:id", requireAdmin(["super_admin", "admin", "sales_manager"]), asyncHandler(updateAdminQuotation));
router.get("/quotations/:id/pdf", asyncHandler(downloadAdminQuotationPdf));
router.post("/quotations/:id/send", requireAdmin(["super_admin", "admin", "sales_manager"]), asyncHandler(sendAdminQuotation));

// Homepage, Settings, Users, Customers, Teams, Contact Enquiries
router.get("/homepage", asyncHandler(listHomepageSections));
router.patch("/homepage/:key", requireAdmin(["super_admin", "admin", "designer"]), asyncHandler(updateHomepageSection));
router.get("/settings", asyncHandler(getSiteSettings));
router.patch("/settings", requireAdmin(["super_admin", "admin"]), asyncHandler(updateSiteSettings));
router.get("/users", requireAdmin(["super_admin", "admin"]), asyncHandler(listAdminUsers));
router.post("/users", requireAdmin(["super_admin"]), asyncHandler(createAdminUser));
router.get("/customers", asyncHandler(listAdminCustomers));
router.get("/customers/:id", asyncHandler(getAdminCustomerDetail));
router.patch("/customers/:id", requireAdmin(["super_admin", "admin"]), asyncHandler(updateAdminCustomer));
router.get("/teams", asyncHandler(listAdminTeams));
router.delete("/teams/:id", requireAdmin(["super_admin", "admin"]), asyncHandler(deleteAdminTeam));

const contactCrud = buildCrudController(ContactEnquiry, { searchFields: ["reference", "fullName", "email", "subject"], defaultSort: { createdAt: -1 } });
router.get("/contact-enquiries", asyncHandler(listContactEnquiries));
router.patch("/contact-enquiries/:id", asyncHandler(contactCrud.update));
router.delete("/contact-enquiries/:id", requireAdmin(["super_admin", "admin"]), asyncHandler(contactCrud.remove));

// Standard CRUD Collections
const mountCrud = (
  basePath: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  model: any,
  opts: Parameters<typeof buildCrudController>[1]
) => {
  const ctrl = buildCrudController(model, opts);
  router.get(basePath, asyncHandler(ctrl.list));
  router.post(basePath, asyncHandler(ctrl.create));
  router.patch(`${basePath}/:id`, asyncHandler(ctrl.update));
  router.delete(`${basePath}/:id`, requireAdmin(["super_admin", "admin"]), asyncHandler(ctrl.remove));
};

mountCrud("/categories", Category, { searchFields: ["name", "slug", "shortTagline"], filterQueryParams: ["kind"], defaultSort: { kind: 1, sortOrder: 1, name: 1 }, autoSlugFrom: "name" });
mountCrud("/sports", Sport, { searchFields: ["name", "slug"], defaultSort: { sortOrder: 1, name: 1 }, autoSlugFrom: "name" });
mountCrud("/variants", ProductVariant, { searchFields: ["sku", "variantName", "colorName", "size"], filterQueryParams: ["productId"], defaultSort: { createdAt: -1 }, populate: ["productId"] });
mountCrud("/templates", DesignTemplate, { searchFields: ["name", "slug", "productType"], defaultSort: { sortOrder: 1, createdAt: -1 }, populate: ["sport"], autoSlugFrom: "name" });
mountCrud("/design-elements", DesignElement, { searchFields: ["name", "category", "type"], filterQueryParams: ["type"], defaultSort: { sortOrder: 1, createdAt: -1 }, autoSlugFrom: "name" });
mountCrud("/partners", Partner, { searchFields: ["name", "sport"], filterQueryParams: ["type"], defaultSort: { type: 1, sortOrder: 1 }, autoSlugFrom: "name" });
mountCrud("/technical-partners", TechnicalPartner, { searchFields: ["name", "materialOrTech", "shortDescription"], defaultSort: { sortOrder: 1 }, autoSlugFrom: "name" });
mountCrud("/testimonials", Testimonial, { searchFields: ["personName", "roleOrTeam", "sport", "quote"], defaultSort: { sortOrder: 1, createdAt: -1 } });
mountCrud("/gallery", GalleryImage, { searchFields: ["title", "caption", "sport"], filterQueryParams: ["category"], defaultSort: { category: 1, sortOrder: 1 } });
mountCrud("/navigation", NavigationItem, { searchFields: ["label", "href"], filterQueryParams: ["location"], defaultSort: { location: 1, sortOrder: 1 } });

export default router;
