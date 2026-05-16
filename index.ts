// backend/src/index.ts
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { rateLimit } from "express-rate-limit";
import { authRouter } from "./routes/auth";
import { resultsRouter } from "./routes/results";
import { examsRouter } from "./routes/exams";
import { boardsRouter } from "./routes/boards";
import { notificationsRouter } from "./routes/notifications";
import { pressReleasesRouter } from "./routes/pressReleases";
import { adminRouter } from "./routes/admin";
import { errorHandler } from "./middleware/errorHandler";
import { requestLogger } from "./middleware/requestLogger";

const app = express();
const PORT = process.env.PORT || 4000;

// ── Security ──────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 200 }));

// ── Parsing ───────────────────────────────────────────────────
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ── Logging ───────────────────────────────────────────────────
app.use(requestLogger);

// ── Routes ────────────────────────────────────────────────────
app.use("/api/auth",           authRouter);
app.use("/api/results",        resultsRouter);
app.use("/api/exams",          examsRouter);
app.use("/api/boards",         boardsRouter);
app.use("/api/notifications",  notificationsRouter);
app.use("/api/press-releases", pressReleasesRouter);
app.use("/api/admin",          adminRouter);

app.get("/api/health", (_, res) => res.json({ status: "ok", ts: new Date() }));

// ── Error handling ────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 MyResult API running on http://localhost:${PORT}`);
});

export default app;
