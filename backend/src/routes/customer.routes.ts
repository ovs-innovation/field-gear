import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { optionalCustomer, requireCustomer } from "../middleware/auth";
import { rateLimit } from "../middleware/rateLimit";
import {
  customerLogin,
  customerLogout,
  customerMe,
  customerRegister,
  customerResetPassword,
  decideCustomerQuotation,
  downloadCustomerQuotationPdf,
  getCustomerPortal,
  updateCustomerProfile,
} from "../controllers/customer.controller";

const router = Router();

router.post("/auth/register", rateLimit("cust-reg", 10, 15 * 60 * 1000), asyncHandler(customerRegister));
router.post("/auth/login", rateLimit("cust-login", 15, 15 * 60 * 1000), asyncHandler(customerLogin));
router.post("/auth/logout", asyncHandler(customerLogout));
router.get("/auth/me", optionalCustomer, asyncHandler(customerMe));
router.post("/auth/reset-password", rateLimit("cust-reset", 10, 15 * 60 * 1000), asyncHandler(customerResetPassword));

router.get("/portal", requireCustomer, asyncHandler(getCustomerPortal));
router.patch("/portal", requireCustomer, asyncHandler(updateCustomerProfile));
router.post("/portal", requireCustomer, asyncHandler(decideCustomerQuotation));
router.get("/quotations/:id/pdf", requireCustomer, asyncHandler(downloadCustomerQuotationPdf));

export default router;
