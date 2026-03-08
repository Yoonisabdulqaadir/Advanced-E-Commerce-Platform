import { Router } from "express";
import {
  createCategory,
  deleteCategory,
  listCategories,
  reorderCategories,
  updateCategory
} from "../controllers/categoryController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/", listCategories);
router.post("/", protect, authorize("admin"), createCategory);
router.patch("/reorder/list", protect, authorize("admin"), reorderCategories);
router.patch("/:id", protect, authorize("admin"), updateCategory);
router.delete("/:id", protect, authorize("admin"), deleteCategory);

export default router;
