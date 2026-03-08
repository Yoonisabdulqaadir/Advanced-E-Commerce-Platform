import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getFeaturedProducts,
  getProductBySlug,
  getSearchSuggestions,
  listSupplierProducts,
  listProducts,
  updateProduct,
  uploadProductImages
} from "../controllers/productController.js";
import { authorize, protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { createProductValidator, updateProductValidator } from "../validators/productValidators.js";
import { upload } from "../middleware/upload.js";

const router = Router();

router.get("/", listProducts);
router.get("/featured", getFeaturedProducts);
router.get("/suggestions/query", getSearchSuggestions);
router.get("/supplier/:supplierId", listSupplierProducts);
router.get("/:slug", getProductBySlug);

router.post("/", protect, authorize("admin", "vendor"), createProductValidator, validate, createProduct);
router.patch("/:id", protect, authorize("admin", "vendor"), updateProductValidator, validate, updateProduct);
router.delete("/:id", protect, authorize("admin"), deleteProduct);
router.post("/upload/images", protect, authorize("admin", "vendor"), upload.array("images", 6), uploadProductImages);

export default router;
