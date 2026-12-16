import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { optionalCustomer } from "../middleware/auth";
import { rateLimit } from "../middleware/rateLimit";
import { uploadSingleImage } from "../uploads/upload.middleware";
import {
  getDesigns,
  getPublicCategoryBySlug,
  getPublicDesignerBootstrap,
  getPublicHomepage,
  getPublicLayout,
  getPublicProductBySlug,
  getPublicSitemapData,
  getPublicSports,
  getPublicWeDeliverCategories,
  listPublicProducts,
  saveDesign,
  submitContactEnquiry,
  submitEnquiry,
  subscribeNewsletter,
  uploadPublicLogo,
} from "../controllers/public.controller";

const router = Router();

router.get("/public/layout", asyncHandler(getPublicLayout));
router.get("/public/homepage", asyncHandler(getPublicHomepage));
router.get("/public/designer", asyncHandler(getPublicDesignerBootstrap));
router.get("/public/sports", asyncHandler(getPublicSports));
router.get("/public/categories/we-deliver", asyncHandler(getPublicWeDeliverCategories));
router.get("/public/categories/:slug", asyncHandler(getPublicCategoryBySlug));
router.get("/public/sitemap", asyncHandler(getPublicSitemapData));

router.get("/products", asyncHandler(listPublicProducts));
router.get("/products/:slug", asyncHandler(getPublicProductBySlug));

router.post(
  "/upload/logo",
  rateLimit("public-upload", 30, 15 * 60 * 1000),
  optionalCustomer,
  uploadSingleImage,
  asyncHandler(uploadPublicLogo)
);

router.get("/designs", optionalCustomer, asyncHandler(getDesigns));
router.post("/designs", optionalCustomer, asyncHandler(saveDesign));

router.post(
  "/enquiries",
  rateLimit("enquiry-submit", 20, 15 * 60 * 1000),
  optionalCustomer,
  asyncHandler(submitEnquiry)
);

router.post(
  "/contact",
  rateLimit("contact-submit", 15, 15 * 60 * 1000),
  asyncHandler(submitContactEnquiry)
);

router.post(
  "/newsletter",
  rateLimit("newsletter", 10, 15 * 60 * 1000),
  asyncHandler(subscribeNewsletter)
);

export default router;
