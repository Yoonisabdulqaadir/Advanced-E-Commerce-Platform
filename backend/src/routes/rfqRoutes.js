import { Router } from "express";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  createRfqValidator,
  respondRfqValidator,
  updateRfqStatusValidator
} from "../validators/rfqValidators.js";
import {
  createRfq,
  listMyRfqs,
  listSupplierRfqs,
  respondToRfq,
  updateRfqStatus
} from "../controllers/rfqController.js";

const router = Router();

router.use(protect);
router.post("/", authorize("customer", "admin"), createRfqValidator, validate, createRfq);
router.get("/me", authorize("customer", "admin"), listMyRfqs);
router.get("/inbox", authorize("vendor", "admin"), listSupplierRfqs);
router.patch("/:id/status", authorize("customer", "vendor", "admin"), updateRfqStatusValidator, validate, updateRfqStatus);
router.patch("/:id/respond", authorize("vendor", "admin"), respondRfqValidator, validate, respondToRfq);

export default router;
