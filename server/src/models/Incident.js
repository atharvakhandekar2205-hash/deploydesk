import mongoose from "mongoose";
const schema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 1000, default: "" },
  severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  status: { type: String, enum: ["Open", "Investigating", "Resolved"], default: "Open" },
  service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  resolvedAt: { type: Date, default: null }
}, { timestamps: true });
schema.index({ owner: 1, status: 1, createdAt: -1 });
export default mongoose.model("Incident", schema);
