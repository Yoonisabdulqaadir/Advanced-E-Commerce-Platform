import { body } from "express-validator";

export const registerValidator = [
  body("name").trim().isLength({ min: 2 }).withMessage("Name is required"),
  body("email").isEmail().withMessage("Valid email is required"),
  body("role").optional().isIn(["customer", "vendor"]).withMessage("Role must be buyer or supplier"),
  body("phone").optional().isLength({ min: 7 }).withMessage("Phone number is invalid"),
  body("country").optional().isLength({ min: 2 }).withMessage("Country is required"),
  body("companyName").optional().isLength({ min: 2 }).withMessage("Company name is invalid"),
  body("businessType").optional().isLength({ min: 2 }).withMessage("Business type is invalid"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters")
    .matches(/[A-Z]/)
    .withMessage("Password must contain one uppercase letter")
    .matches(/[a-z]/)
    .withMessage("Password must contain one lowercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain one number")
];

export const loginValidator = [
  body("email").isEmail().withMessage("Valid email is required"),
  body("password").isString().isLength({ min: 8 }).withMessage("Password is required")
];

export const emailValidator = [body("email").isEmail().withMessage("Valid email is required")];

export const resetPasswordValidator = [
  body("token").isString().notEmpty().withMessage("Reset token is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
];
