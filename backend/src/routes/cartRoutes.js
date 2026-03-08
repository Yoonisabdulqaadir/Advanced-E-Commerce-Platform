import { Router } from "express";
import { clearMyCart, getMyCart, syncMyCart } from "../controllers/cartController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, getMyCart);
router.put("/sync", protect, syncMyCart);
router.delete("/clear", protect, clearMyCart);

export default router;
