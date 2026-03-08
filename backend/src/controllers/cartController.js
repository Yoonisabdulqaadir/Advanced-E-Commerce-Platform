import { Cart } from "../models/Cart.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";

export const getMyCart = catchAsync(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
  res.status(200).json({ success: true, data: cart?.items || [] });
});

export const syncMyCart = catchAsync(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) throw new AppError("Items must be an array", 422);

  const normalized = items.map((item) => ({
    product: item.product,
    quantity: Math.max(1, Number(item.quantity) || 1)
  }));

  const cart = await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: normalized },
    { upsert: true, new: true, runValidators: true }
  ).populate("items.product");

  res.status(200).json({ success: true, data: cart.items });
});

export const clearMyCart = catchAsync(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { new: true, upsert: true });
  res.status(200).json({ success: true, message: "Cart cleared" });
});
