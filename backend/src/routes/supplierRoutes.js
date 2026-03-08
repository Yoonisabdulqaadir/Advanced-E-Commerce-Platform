import { Router } from "express";
import { getSupplierStorefront, listSuppliers } from "../controllers/supplierController.js";

const router = Router();

router.get("/", listSuppliers);
router.get("/:id", getSupplierStorefront);

export default router;
