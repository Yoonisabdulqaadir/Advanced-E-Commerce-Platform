import { Router } from "express";
import { createReview, listReviewsByProduct, voteReview } from "../controllers/reviewController.js";
import { protect } from "../middleware/auth.js";

const router = Router();

router.get("/product/:productId", listReviewsByProduct);
router.post("/product/:productId", protect, createReview);
router.post("/:reviewId/vote", protect, voteReview);

export default router;
