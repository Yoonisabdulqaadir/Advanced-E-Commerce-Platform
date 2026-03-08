import { body } from "express-validator";

export const createProductValidator = [
  body("name").trim().isLength({ min: 2 }).withMessage("Product name is required"),
  body("slug").trim().isLength({ min: 2 }).withMessage("Slug is required"),
  body("description").trim().isLength({ min: 10 }).withMessage("Description is too short"),
  body("price").isFloat({ min: 0 }).withMessage("Price must be a positive number"),
  body("stock").isInt({ min: 0 }).withMessage("Stock must be a positive integer"),
  body("moq").optional().isInt({ min: 1 }).withMessage("MOQ must be at least 1"),
  body("unit").optional().isString(),
  body("leadTimeDays").optional().isInt({ min: 0 }).withMessage("Lead time must be >= 0"),
  body("supplierCountry").optional().isString(),
  body("category").isMongoId().withMessage("Valid category is required"),
  body("brand").trim().isLength({ min: 1 }).withMessage("Brand is required")
];

export const updateProductValidator = [
  body("price").optional().isFloat({ min: 0 }).withMessage("Price must be a positive number"),
  body("discountPrice").optional().isFloat({ min: 0 }).withMessage("Discount price must be a positive number"),
  body("stock").optional().isInt({ min: 0 }).withMessage("Stock must be a positive integer")
];
