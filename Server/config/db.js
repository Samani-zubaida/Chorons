import mongoose from "mongoose";

export const connectDB = async () => {
  const mongoUri =
    process.env.MONGODB_URL || process.env.MONGODB_URI || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error(
      "MongoDB connection string missing. Set MONGODB_URL (or MONGODB_URI) in environment variables."
    );
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`Database Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error("Database Connection Error:", error.message);
    process.exit(1);
  }
};

export default connectDB;
