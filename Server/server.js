import "./config/env.js";
import { connectDB } from "./config/db.js";
import app from "./app.js";
import User from "./models/User.js";
import Course from "./models/Course.js";
import Batch from "./models/Batch.js";
import Lecture from "./models/Lecture.js";

const PORT = process.env.PORT || 5000;

await connectDB();

await Promise.all([
  User.init(),
  Course.init(),
  Batch.init(),
  Lecture.init(),
]);

app.listen(PORT, () => {
  console.log(`Server is running on port: ${PORT}`);
});
