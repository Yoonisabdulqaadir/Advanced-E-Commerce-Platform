import { Router } from "express";
import { checkout, listMyOrders, listOrders, refundOrder, updateOrderStatus } from "../controllers/orderController.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { checkoutValidator } from "../validators/orderValidators.js";

const router = Router();

router.post("/checkout", protect, checkoutValidator, validate, checkout);
router.get("/me", protect, listMyOrders);
router.get("/", protect, authorize("admin", "vendor"), listOrders);
router.patch("/:id/status", protect, authorize("admin", "vendor"), updateOrderStatus);
router.post("/:id/refund", protect, authorize("admin"), refundOrder);

export default router;
