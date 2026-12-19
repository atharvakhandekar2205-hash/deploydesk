import mongoose from "mongoose";
const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  environment: { type: String, enum: ["Development", "Staging", "Production"], default: "Production" },
  url: { type: String, trim: true, default: "" },
  status: { type: String, enum: ["Operational", "Degraded", "Down"], default: "Operational" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });
schema.index({ owner: 1, createdAt: -1 });
export default mongoose.model("Service", schema);
