import { Router } from "express";
import { createCoupon, listCoupons, validateCoupon } from "../controllers/couponController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, authorize("admin"), listCoupons);
router.post("/", protect, authorize("admin"), createCoupon);
router.post("/validate", protect, validateCoupon);

export default router;
