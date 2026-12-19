import { Router } from "express";
import Service from "../models/Service.js";
import Deployment from "../models/Deployment.js";
import Incident from "../models/Incident.js";
import { auth } from "../middleware/auth.js";
const router = Router();
router.use(auth);

const models = { services: Service, deployments: Deployment, incidents: Incident };
const allowed = {
  services: ["name", "environment", "url", "status"],
  deployments: ["service", "version", "environment", "status", "commit", "notes"],
  incidents: ["title", "description", "severity", "status", "service"]
};
function pick(obj, keys) {
  return Object.fromEntries(keys.filter(k => obj[k] !== undefined).map(k => [k, obj[k]]));
}
function validId(id) { return /^[a-f\d]{24}$/i.test(id); }

router.get("/:type", async (req, res, next) => {
  try {
    const Model = models[req.params.type];
    if (!Model) return res.status(404).json({ message: "Unknown resource" });
    const query = { owner: req.userId };
    if (req.query.status) query.status = req.query.status;
    let findQuery = Model.find(query).sort({ createdAt: -1 }).limit(100);
    if (req.params.type !== "services") findQuery = findQuery.populate("service", "name");
    const docs = await findQuery;
    res.json({ data: docs });
  } catch (e) { next(e); }
});
router.post("/:type", async (req, res, next) => {
  try {
    const type = req.params.type, Model = models[type];
    if (!Model) return res.status(404).json({ message: "Unknown resource" });
    const data = pick(req.body, allowed[type]);
    if (type === "deployments" || type === "incidents") {
      if (!data.service || !validId(String(data.service)) ||
          !(await Service.exists({ _id: data.service, owner: req.userId })))
        return res.status(400).json({ message: "Choose a valid service belonging to your account." });
    }
    const doc = await Model.create({ ...data, owner: req.userId });
    if (type !== "services") await doc.populate("service", "name");
    res.status(201).json({ data: doc });
  } catch (e) { next(e); }
});
router.patch("/:type/:id", async (req, res, next) => {
  try {
    const type = req.params.type, Model = models[type];
    if (!Model) return res.status(404).json({ message: "Unknown resource" });
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid record ID" });
    const data = pick(req.body, allowed[type]);

    // Verify that a replacement service belongs to the authenticated user.
    if ((type === "deployments" || type === "incidents") && data.service) {
      if (!validId(String(data.service)) ||
          !(await Service.exists({ _id: data.service, owner: req.userId }))) {
        return res.status(400).json({
          message: "Choose a valid service belonging to your account."
        });
      }
    }

    if (type === "incidents" && data.status === "Resolved") {
      data.resolvedAt = new Date();
    }

    let updateQuery = Model.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId }, data,
      { returnDocument: "after", runValidators: true }
    );
    if (type !== "services") updateQuery = updateQuery.populate("service", "name");
    const doc = await updateQuery;
    if (!doc) return res.status(404).json({ message: "Record not found" });
    res.json({ data: doc });
  } catch (e) { next(e); }
});
router.delete("/:type/:id", async (req, res, next) => {
  try {
    const Model = models[req.params.type];
    if (!Model) return res.status(404).json({ message: "Unknown resource" });
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid record ID" });
    const doc = await Model.findOneAndDelete({ _id: req.params.id, owner: req.userId });
    if (!doc) return res.status(404).json({ message: "Record not found" });
    res.json({ message: "Deleted successfully" });
  } catch (e) { next(e); }
});
export default router;
