import { Coupon } from "../models/Coupon.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";
import { sanitizeText } from "../utils/sanitize.js";

export const listCoupons = catchAsync(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: coupons });
});

export const createCoupon = catchAsync(async (req, res) => {
  const coupon = await Coupon.create({
    code: sanitizeText(req.body.code).toUpperCase(),
    type: req.body.type,
    value: Number(req.body.value),
    minPurchase: Number(req.body.minPurchase || 0),
    expiresAt: req.body.expiresAt,
    usageLimit: Number(req.body.usageLimit || 0),
    isActive: req.body.isActive !== false
  });
  res.status(201).json({ success: true, data: coupon });
});

export const validateCoupon = catchAsync(async (req, res) => {
  const { code, subtotal } = req.body;
  const coupon = await Coupon.findOne({ code: sanitizeText(code).toUpperCase(), isActive: true });
  if (!coupon) throw new AppError("Coupon not found", 404);
  if (coupon.expiresAt < new Date()) throw new AppError("Coupon has expired", 400);
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) throw new AppError("Coupon usage exceeded", 400);
  if (Number(subtotal) < coupon.minPurchase) throw new AppError("Minimum purchase not met", 400);

  const discount =
    coupon.type === "percentage" ? (Number(subtotal) * coupon.value) / 100 : Math.min(Number(subtotal), coupon.value);

  res.status(200).json({
    success: true,
    data: {
      code: coupon.code,
      discount
    }
  });
});
