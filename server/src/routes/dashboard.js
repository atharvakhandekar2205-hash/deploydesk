import { Router } from "express";
import { auth } from "../middleware/auth.js";
import Service from "../models/Service.js";
import Deployment from "../models/Deployment.js";
import Incident from "../models/Incident.js";
const router = Router();
router.get("/", auth, async (req, res, next) => {
  try {
    const owner = req.userId;
    const [services, deployments, incidents, successful, failed, openIncidents, recent] = await Promise.all([
      Service.countDocuments({ owner }),
      Deployment.countDocuments({ owner }),
      Incident.countDocuments({ owner }),
      Deployment.countDocuments({ owner, status: "Successful" }),
      Deployment.countDocuments({ owner, status: "Failed" }),
      Incident.countDocuments({ owner, status: { $ne: "Resolved" } }),
      Deployment.find({ owner }).populate("service", "name").sort({ createdAt: -1 }).limit(5)
    ]);
    res.json({ data: { services, deployments, incidents, successful, failed, openIncidents,
      successRate: deployments ? Math.round(successful / deployments * 100) : 0, recent } });
  } catch (e) { next(e); }
});
export default router;
