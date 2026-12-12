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

app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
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

// Mount routes
app.use("/api/auth", authRoutes);
app.use("/api/admin/instructors", adminInstructorRouter);
app.use("/api/admin/courses", courseRoutes);
app.use("/api/admin/batches", batchRouter);
app.use("/api/admin/lectures", lectureRoutes);
app.use("/api/instructor", instructorSelfRouter);

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;
