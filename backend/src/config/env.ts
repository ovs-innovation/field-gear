import path from "path";
import dotenv from "dotenv";

// Load environment from root .env.local / .env or backend/.env
const rootDir = path.resolve(process.cwd(), "..");
dotenv.config({ path: path.join(rootDir, ".env.local") });
dotenv.config({ path: path.join(rootDir, ".env") });
dotenv.config({ path: path.join(process.cwd(), ".env.local") });
dotenv.config({ path: path.join(process.cwd(), ".env") });

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.BACKEND_PORT || process.env.PORT || 5000),
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/field-gear",
  adminJwtSecret:
    process.env.ADMIN_JWT_SECRET || "field-gear-dev-only-admin-secret-key-2026",
  customerJwtSecret:
    process.env.CUSTOMER_JWT_SECRET ||
    "field-gear-dev-only-customer-secret-key-2026",
  frontendUrl: process.env.FRONTEND_URL || "http://localhost:3000",
  adminUrl: process.env.ADMIN_URL || "http://localhost:3001",
  corsOrigins: (
    process.env.CORS_ORIGINS ||
    "http://localhost:3000,http://localhost:3001,http://127.0.0.1:3000,http://127.0.0.1:3001"
  )
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  storageRoot: path.resolve(
    process.env.STORAGE_DIR || path.join(rootDir, "storage", "uploads")
  ),
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || "admin@fieldgearsports.com",
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || "FieldGearAdmin!2026",
  seedAdminName: process.env.SEED_ADMIN_NAME || "Field Gear Super Admin",
};
