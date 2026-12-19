import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import resourceRoutes from "./routes/resources.js";
import dashboardRoutes from "./routes/dashboard.js";
import { notFound, errorHandler } from "./middleware/errors.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }), authRoutes);
app.get("/api/health", (req, res) => res.json({ status: "ok", service: "DeployDesk API" }));
app.use("/api/dashboard", dashboardRoutes);
app.use("/api", resourceRoutes);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
if (process.env.NODE_ENV !== "test") {
  connectDB().then(() => app.listen(port, () => console.log(`API listening on ${port}`)))
    .catch(err => { console.error("Startup failed:", err.message); process.exit(1); });
}
export default app;
