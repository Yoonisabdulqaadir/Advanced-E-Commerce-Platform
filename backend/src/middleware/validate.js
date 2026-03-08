import { validationResult } from "express-validator";
import { AppError } from "../utils/appError.js";

export const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return next(new AppError(errors.array().map((item) => item.msg).join(", "), 422));
  }
  return next();
};
