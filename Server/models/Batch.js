import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: [true, "Course reference is required"],
    },
    batchName: {
      type: String,
      required: [true, "Batch name is required"],
      trim: true,
      maxlength: [120, "Batch name cannot exceed 120 characters"],
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [1000, "Batch description cannot exceed 1000 characters"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

batchSchema.index({ course: 1, batchName: 1 }, { unique: true });

const Batch = mongoose.model("Batch", batchSchema);
export default Batch;
