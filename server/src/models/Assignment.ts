import mongoose from "mongoose";

const assignmentSchema = new mongoose.Schema({
  engineerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  allocationPercentage: { type: Number, min: 1, max: 100, required: true },
  startDate: { type: Date, required: true },
  endDate: {
    type: Date,
    required: true,
    validate: {
      validator(this: any, end: Date) {
        return !this.startDate || end >= this.startDate;
      },
      message: "End date must be on or after the start date",
    },
  },
  role: { type: String, required: true },
});

export const Assignment = mongoose.model("Assignment", assignmentSchema);
