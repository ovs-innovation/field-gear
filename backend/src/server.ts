import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { env } from "./config/env";
import { connectDB } from "./config/db";
import apiRoutes from "./routes";
import { errorHandler } from "./middleware/errorHandler";

const app = express();

app.use(
  cors({
    origin: env.corsOrigins,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ extended: true, limit: "15mb" }));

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

startServer().catch((err) => {
  console.error("Failed to start Field Gear Backend:", err);
  process.exit(1);
});
