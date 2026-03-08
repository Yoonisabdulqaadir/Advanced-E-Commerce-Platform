import { Router } from "express";
import {
  getDashboardMetrics,
  listUsers,
  updateSupplierVerification,
  updateUserRole
} from "../controllers/adminController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.use(protect, authorize("admin"));
router.get("/metrics", getDashboardMetrics);
router.get("/users", listUsers);
router.patch("/users/:id/role", updateUserRole);
router.patch("/users/:id/verify-supplier", updateSupplierVerification);

export default router;
