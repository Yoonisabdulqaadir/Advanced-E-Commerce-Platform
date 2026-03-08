import { body } from "express-validator";

export const checkoutValidator = [
  body("items").isArray({ min: 1 }).withMessage("Cart items are required"),
  body("items.*.product").isMongoId().withMessage("Valid product id is required"),
  body("items.*.quantity").isInt({ min: 1 }).withMessage("Quantity must be at least 1"),
  body("shippingAddress.fullName").isLength({ min: 2 }).withMessage("Full name is required"),
  body("shippingAddress.email").isEmail().withMessage("Valid shipping email is required"),
  body("shippingAddress.phone").isLength({ min: 8 }).withMessage("Phone is required"),
  body("shippingAddress.address").isLength({ min: 4 }).withMessage("Address is required"),
  body("shippingAddress.city").isLength({ min: 2 }).withMessage("City is required"),
  body("shippingAddress.country").isLength({ min: 2 }).withMessage("Country is required"),
  body("shippingAddress.postalCode").isLength({ min: 3 }).withMessage("Postal code is required"),
  body("paymentMethod").isIn(["stripe", "paypal", "cod"]).withMessage("Invalid payment method"),
  body("couponCode").optional().isString()
];
