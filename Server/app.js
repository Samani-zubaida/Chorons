import express from "express";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import {
  adminInstructorRouter,
  instructorSelfRouter,
} from "./routes/instructorRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import { batchRouter } from "./routes/batchRoutes.js";
import lectureRoutes from "./routes/lectureRoutes.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

app.set("trust proxy", 1);

const configuredOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const allowedOrigins =
  process.env.NODE_ENV === "production"
    ? configuredOrigins
    : Array.from(
        new Set([
          ...configuredOrigins,
          "http://localhost:5173",
          "http://127.0.0.1:5173",
        ])
      );

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.length === 0) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/+$/, "");
      if (allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "4mb" }));

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Lecture Scheduling API server is running",
  });
});

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "API is healthy",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/admin/instructors", adminInstructorRouter);
app.use("/api/admin/courses", courseRoutes);
app.use("/api/admin/batches", batchRouter);
app.use("/api/admin/lectures", lectureRoutes);
app.use("/api/instructor", instructorSelfRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
