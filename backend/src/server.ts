import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { connectDB } from "./config/db";
import apiRoutes from "./routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

const allowedOrigins = new Set(env.corsOrigins.map((o) => o.replace(/\/$/, "")));

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const cleanOrigin = origin.replace(/\/$/, "");
      if (allowedOrigins.has(cleanOrigin)) return callback(null, true);
      return callback(null, false);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

app.get("/", (_req, res) => {
  res.json({ status: "ok", service: "field-gear-backend" });
});

app.use(async (_req, _res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    next(err);
  }
});

app.use("/api", apiRoutes);
app.use(errorHandler);

async function startServer() {
  await connectDB();
  app.listen(env.port, () => {
    console.log(
      `Field Gear Backend running at http://localhost:${env.port} (CORS: ${env.corsOrigins.join(", ")})`
    );
  });
}

if (!process.env.VERCEL) {
  startServer().catch((err) => {
    console.error("Failed to start Field Gear Backend:", err);
    process.exit(1);
  });
}

export default app;
