import { Router } from "express";
import { asyncHandler } from "../middleware/errorHandler";
import { serveLocalMedia } from "../controllers/public.controller";

const router = Router();

router.get("/:filename", asyncHandler(serveLocalMedia));

export default router;
