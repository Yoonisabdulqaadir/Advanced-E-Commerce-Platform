import { body } from "express-validator";

export const createRfqValidator = [
  body("productId").isMongoId().withMessage("Valid productId is required"),
  body("quantity").optional().isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  body("targetPrice").optional().isFloat({ min: 0 }).withMessage("Target price must be positive"),
  body("message").isString().trim().isLength({ min: 10 }).withMessage("Message must be at least 10 characters")
];

export const respondRfqValidator = [
  body("message").optional().isString().trim().isLength({ min: 2 }).withMessage("Response message is invalid"),
  body("quotedPrice").optional().isFloat({ min: 0 }).withMessage("Quoted price must be positive"),
  body("leadTimeDays").optional().isInt({ min: 0 }).withMessage("Lead time must be a positive number")
];

export const updateRfqStatusValidator = [
  body("status")
    .isIn(["pending", "quoted", "accepted", "rejected", "cancelled", "closed"])
    .withMessage("Invalid status")
];
