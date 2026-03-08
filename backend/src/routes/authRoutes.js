import { Router } from "express";
import {
  forgotPassword,
  login,
  logout,
  me,
  refreshToken,
  register,
  resetPassword,
  verifyEmail
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import {
  emailValidator,
  loginValidator,
  registerValidator,
  resetPasswordValidator
} from "../validators/authValidators.js";
import { authLimiter } from "../middleware/rateLimiter.js";

const router = Router();

router.post("/register", authLimiter, registerValidator, validate, register);
router.post("/login", authLimiter, loginValidator, validate, login);
router.post("/refresh-token", refreshToken);
router.post("/forgot-password", authLimiter, emailValidator, validate, forgotPassword);
router.post("/reset-password", authLimiter, resetPasswordValidator, validate, resetPassword);
router.get("/verify-email", verifyEmail);
router.post("/logout", logout);
router.get("/me", protect, me);

export default router;
