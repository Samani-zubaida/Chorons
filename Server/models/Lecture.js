import mongoose from "mongoose";

const lectureSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Course reference is required"],
    },
    batch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Batch",
      required: [true, "Batch reference is required"],
    },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Instructor reference is required"],
    },
    date: {
      type: Date,
      required: [true, "Lecture date is required"],
    },
    // Canonical UTC calendar date string (YYYY-MM-DD) used for timezone-safe conflict detection
    dateKey: {
      type: String,
      required: [true, "Normalized dateKey is required"],
      match: [/^\d{4}-\d{2}-\d{2}$/, "Invalid dateKey format"],
    },
    startTime: {
      type: String,
      required: [true, "Start time is required"],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "Start time must be in HH:MM format"],
    },
    endTime: {
      type: String,
      required: [true, "End time is required"],
      match: [/^([01]\d|2[0-3]):([0-5]\d)$/, "End time must be in HH:MM format"],
    },
    status: {
      type: String,
      enum: {
        values: ["scheduled", "completed", "cancelled"],
        message: "Status must be scheduled, completed, or cancelled",
      },
      default: "scheduled",
    },
    // Tracks whether this lecture occupies the instructor's calendar date slot
    isActive: {
      type: Boolean,
      default: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Creator reference is required"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.isActive;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.isActive;
        delete ret.__v;
        return ret;
      },
    },
  }
);

lectureSchema.pre("validate", function () {
  this.isActive = this.status !== "cancelled";
});

// Atomic database-level guard: at most one active lecture per instructor per calendar date
lectureSchema.index(
  { instructor: 1, dateKey: 1 },
  {
    unique: true,
    partialFilterExpression: { isActive: true },
  }
);

lectureSchema.index({ date: 1, status: 1 });
lectureSchema.index({ course: 1, batch: 1 });
lectureSchema.index({ instructor: 1, date: 1 });

const Lecture = mongoose.model("Lecture", lectureSchema);
export default Lecture;
