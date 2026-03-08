import { User } from "../models/User.js";
import { verifyAccessToken } from "../utils/tokens.js";
import { AppError } from "../utils/appError.js";
import { catchAsync } from "../utils/catchAsync.js";

export const protect = catchAsync(async (req, _res, next) => {
  let token = null;
  if (req.headers.authorization?.startsWith("Bearer ")) {
    token = req.headers.authorization.split(" ")[1];
  }
  if (!token && req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    throw new AppError("Unauthorized", 401);
  }

  const payload = verifyAccessToken(token);
  const user = await User.findById(payload.id).select("-password");
  if (!user || !user.isActive) {
    throw new AppError("Invalid user session", 401);
  }

  req.user = user;
  next();
});

export const authorize =
  (...roles) =>
  (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new AppError("Forbidden", 403));
    }
    return next();
  };
