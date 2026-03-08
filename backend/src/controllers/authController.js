import crypto from "crypto";
import { User } from "../models/User.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken, verifyAccessToken } from "../utils/tokens.js";
import { sanitizeText } from "../utils/sanitize.js";
import { sendEmail } from "../services/emailService.js";
import { env, isProd } from "../config/env.js";

function buildAuthPayload(user) {
  const payload = {
    id: user._id.toString(),
    role: user.role
  };

  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  return { accessToken, refreshToken };
}

function userDto(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    country: user.country,
    companyName: user.companyName,
    businessType: user.businessType,
    verifiedSupplier: user.verifiedSupplier,
    address: user.address,
    avatar: user.avatar,
    role: user.role,
    emailVerified: user.emailVerified
  };
}

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: isProd
};

const roleCookieOptions = {
  httpOnly: false,
  sameSite: "lax",
  secure: isProd
};

export const register = catchAsync(async (req, res) => {
  const name = sanitizeText(req.body.name);
  const email = sanitizeText(req.body.email).toLowerCase();
  const password = req.body.password;
  const role = req.body.role === "vendor" ? "vendor" : "customer";
  const phone = sanitizeText(req.body.phone);
  const country = sanitizeText(req.body.country);
  const companyName = sanitizeText(req.body.companyName);
  const businessType = sanitizeText(req.body.businessType);

  const exists = await User.findOne({ email });
  if (exists) throw new AppError("Email already in use", 409);

  if (role === "vendor" && !companyName) {
    throw new AppError("Company name is required for supplier accounts", 422);
  }

  const user = await User.create({
    name,
    email,
    password,
    role,
    phone,
    country,
    companyName,
    businessType,
    verifiedSupplier: role === "vendor" ? false : undefined
  });
  const tokens = buildAuthPayload(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  const verificationToken = signAccessToken({ id: user._id.toString(), type: "verify-email" });
  await sendEmail({
    to: user.email,
    subject: "Verify your email",
    html: `<p>Welcome ${user.name}. Verify your email by visiting: <a href="${env.clientUrl}/verify-email?token=${verificationToken}">Verify</a></p>`
  });

  res
    .cookie("accessToken", tokens.accessToken, cookieOptions)
    .cookie("refreshToken", tokens.refreshToken, cookieOptions)
    .cookie("role", user.role, roleCookieOptions)
    .status(201)
    .json({
      success: true,
      message: "Registration successful",
      data: { user: userDto(user), ...tokens }
    });
});

export const login = catchAsync(async (req, res) => {
  const email = sanitizeText(req.body.email).toLowerCase();
  const password = req.body.password;
  const user = await User.findOne({ email }).select("+password");
  if (!user) throw new AppError("Invalid credentials", 401);

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) throw new AppError("Invalid credentials", 401);

  const tokens = buildAuthPayload(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  res
    .cookie("accessToken", tokens.accessToken, cookieOptions)
    .cookie("refreshToken", tokens.refreshToken, cookieOptions)
    .cookie("role", user.role, roleCookieOptions)
    .status(200)
    .json({ success: true, message: "Login successful", data: { user: userDto(user), ...tokens } });
});

export const refreshToken = catchAsync(async (req, res) => {
  const token = req.body.refreshToken || req.cookies.refreshToken;
  if (!token) throw new AppError("Refresh token missing", 401);

  const payload = verifyRefreshToken(token);
  const user = await User.findById(payload.id);
  if (!user || user.refreshToken !== token) {
    throw new AppError("Invalid refresh token", 401);
  }

  const tokens = buildAuthPayload(user);
  user.refreshToken = tokens.refreshToken;
  await user.save();

  res
    .cookie("accessToken", tokens.accessToken, cookieOptions)
    .cookie("refreshToken", tokens.refreshToken, cookieOptions)
    .cookie("role", user.role, roleCookieOptions)
    .status(200)
    .json({ success: true, data: tokens });
});

export const logout = catchAsync(async (req, res) => {
  if (req.user?._id) {
    await User.findByIdAndUpdate(req.user._id, { $unset: { refreshToken: 1 } });
  } else if (req.body.refreshToken) {
    try {
      const payload = verifyRefreshToken(req.body.refreshToken);
      await User.findByIdAndUpdate(payload.id, { $unset: { refreshToken: 1 } });
    } catch {
      // clear cookies even if refresh token is invalid
    }
  }

  res.clearCookie("accessToken").clearCookie("refreshToken").clearCookie("role").status(200).json({
    success: true,
    message: "Logged out"
  });
});

export const me = catchAsync(async (req, res) => {
  res.status(200).json({ success: true, data: userDto(req.user) });
});

export const forgotPassword = catchAsync(async (req, res) => {
  const email = sanitizeText(req.body.email).toLowerCase();
  const user = await User.findOne({ email });
  if (!user) {
    return res.status(200).json({ success: true, message: "If the account exists, reset instructions were sent." });
  }

  const token = crypto.randomBytes(32).toString("hex");
  user.resetToken = crypto.createHash("sha256").update(token).digest("hex");
  user.resetTokenExpires = Date.now() + 15 * 60 * 1000;
  await user.save();

  const resetUrl = `${req.protocol}://${req.get("host")}/reset-password?token=${token}`;
  await sendEmail({
    to: user.email,
    subject: "Reset your password",
    html: `<p>Reset your password using this link: <a href="${resetUrl}">${resetUrl}</a></p>`
  });

  res.status(200).json({ success: true, message: "Password reset email sent" });
});

export const resetPassword = catchAsync(async (req, res) => {
  const hashedToken = crypto.createHash("sha256").update(req.body.token).digest("hex");
  const user = await User.findOne({
    resetToken: hashedToken,
    resetTokenExpires: { $gt: Date.now() }
  });

  if (!user) throw new AppError("Invalid or expired reset token", 400);
  user.password = req.body.password;
  user.resetToken = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  res.status(200).json({ success: true, message: "Password reset successful" });
});

export const verifyEmail = catchAsync(async (req, res) => {
  const { token } = req.query;
  if (!token) throw new AppError("Verification token is required", 400);

  const payload = verifyAccessToken(token);
  if (payload.type !== "verify-email") throw new AppError("Invalid token", 400);
  await User.findByIdAndUpdate(payload.id, { emailVerified: true });

  res.status(200).json({ success: true, message: "Email verified successfully" });
});
