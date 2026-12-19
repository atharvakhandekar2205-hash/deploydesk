import mongoose from "mongoose";
const schema = new mongoose.Schema({
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  version: { type: String, required: true, trim: true, maxlength: 40 },
  environment: { type: String, enum: ["Development", "Staging", "Production"], default: "Production" },
  status: { type: String, enum: ["Successful", "Failed", "In Progress"], default: "In Progress" },
  commit: { type: String, trim: true, maxlength: 100, default: "" },
  notes: { type: String, trim: true, maxlength: 500, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
schema.index({ owner: 1, createdAt: -1 });
export default mongoose.model("Deployment", schema);
