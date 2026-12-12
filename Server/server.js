import "./config/env.js";
import { connectDB } from "./config/db.js";
import app from "./app.js";
import User from "./models/User.js";
import Course from "./models/Course.js";
import Batch from "./models/Batch.js";
import Lecture from "./models/Lecture.js";

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is missing. Set JWT_SECRET in environment variables.");
  process.exit(1);
}

if (process.env.NODE_ENV === "production" && !process.env.CLIENT_URL) {
  console.warn(
    "Warning: CLIENT_URL is not set. Set CLIENT_URL to your Vercel frontend URL to restrict CORS origins."
  );
}

const PORT = process.env.PORT || 5000;

await connectDB();

await Promise.all([
  User.init(),
  Course.init(),
  Batch.init(),
  Lecture.init(),
]);

const server = app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});

export default server;