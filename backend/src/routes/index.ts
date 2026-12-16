import { Router } from "express";
import adminRoutes from "./admin.routes";
import publicRoutes from "./public.routes";
import customerRoutes from "./customer.routes";
import mediaRoutes from "./media.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "field-gear-backend" });
});

router.use("/admin", adminRoutes);
router.use("/customer", customerRoutes);
router.use("/media", mediaRoutes);
router.use("/", publicRoutes);

export default router;
