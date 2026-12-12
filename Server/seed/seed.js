import "../config/env.js";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import User from "../models/User.js";
import Course from "../models/Course.js";
import Batch from "../models/Batch.js";
import Lecture from "../models/Lecture.js";

const SEED_ADMIN = {
  name: "System Admin",
  email: "admin@chorons.dev",
  password: "Admin@1234",
  role: "admin",
  profileImage: "https://api.dicebear.com/9.x/initials/svg?seed=System%20Admin",
};

const SEED_INSTRUCTORS = [
  {
    name: "Rahul Sharma",
    email: "rahul@chorons.dev",
    password: "Instructor@123",
    role: "instructor",
    profileImage: "https://api.dicebear.com/9.x/initials/svg?seed=Rahul%20Sharma",
  },
  {
    name: "Priya Nair",
    email: "priya@chorons.dev",
    password: "Instructor@123",
    role: "instructor",
    profileImage: "https://api.dicebear.com/9.x/initials/svg?seed=Priya%20Nair",
  },
  {
    name: "Arjun Mehta",
    email: "arjun@chorons.dev",
    password: "Instructor@123",
    role: "instructor",
    profileImage: "https://api.dicebear.com/9.x/initials/svg?seed=Arjun%20Mehta",
  },
  {
    name: "Sneha Verma",
    email: "sneha@chorons.dev",
    password: "Instructor@123",
    role: "instructor",
    profileImage: "https://api.dicebear.com/9.x/initials/svg?seed=Sneha%20Verma",
  },
  {
    name: "Vikram Rao",
    email: "vikram@chorons.dev",
    password: "Instructor@123",
    role: "instructor",
    profileImage: "https://api.dicebear.com/9.x/initials/svg?seed=Vikram%20Rao",
  },
];

const seedDatabase = async () => {
  await connectDB();

  await Promise.all([
    User.init(),
    Course.init(),
    Batch.init(),
    Lecture.init(),
  ]);

  // Clear existing data so seed can be re-run cleanly
  await Promise.all([
    Lecture.deleteMany({}),
    Batch.deleteMany({}),
    Course.deleteMany({}),
    User.deleteMany({}),
  ]);

  // Create Admin
  const admin = await User.create(SEED_ADMIN);

  // Create 5 Instructors (User pre-save hook hashes passwords)
  const instructors = [];
  for (const inst of SEED_INSTRUCTORS) {
    const created = await User.create(inst);
    instructors.push(created);
  }

  // Create Sample Courses
  const courses = await Course.insertMany([
    {
      name: "React.js Frontend Mastery",
      level: "Intermediate",
      description:
        "Component architecture, hooks, state management, and performance optimization with React.",
      image: "https://placehold.co/600x400?text=React+Mastery",
      createdBy: admin._id,
    },
    {
      name: "Node.js & Express Backend",
      level: "Intermediate",
      description:
        "RESTful API design, authentication, Mongoose modeling, and scalable server patterns.",
      image: "https://placehold.co/600x400?text=Node.js+Backend",
      createdBy: admin._id,
    },
    {
      name: "MongoDB Database Engineering",
      level: "Advanced",
      description:
        "Schema design, indexing strategies, aggregation pipelines, and multi-document ACID transactions.",
      image: "https://placehold.co/600x400?text=MongoDB+Engineering",
      createdBy: admin._id,
    },
  ]);

  // Create Multiple Batches per Course
  const batches = await Batch.insertMany([
    {
      course: courses[0]._id,
      batchName: "React Batch A",
      description: "Weekday morning cohort (09:00 - 11:00)",
    },
    {
      course: courses[0]._id,
      batchName: "React Batch B",
      description: "Weekday evening cohort (18:00 - 20:00)",
    },
    {
      course: courses[1]._id,
      batchName: "Node.js Batch A",
      description: "Weekday morning cohort (10:00 - 12:00)",
    },
    {
      course: courses[1]._id,
      batchName: "Node.js Batch B",
      description: "Weekend intensive cohort (11:00 - 14:00)",
    },
    {
      course: courses[2]._id,
      batchName: "MongoDB Batch A",
      description: "Evening advanced engineering cohort",
    },
    {
      course: courses[2]._id,
      batchName: "MongoDB Batch B",
      description: "Weekend database architecture cohort",
    },
  ]);

  console.log("Seed completed successfully:");
  console.log(`- Admin created: ${admin.email}`);
  console.log(`- Instructors created: ${instructors.length}`);
  console.log(`- Courses created: ${courses.length}`);
  console.log(`- Batches created: ${batches.length}`);

  await mongoose.disconnect();
};

seedDatabase()
  .then(() => {
    process.exit(0);
  })
  .catch(async (error) => {
    console.error("Seed failed:", error);
    await mongoose.disconnect();
    process.exit(1);
  });
