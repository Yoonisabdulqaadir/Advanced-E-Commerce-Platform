import { Wishlist } from "../models/Wishlist.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";

export const getWishlist = catchAsync(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate("items");
  res.status(200).json({ success: true, data: wishlist?.items || [] });
});

export const addToWishlist = catchAsync(async (req, res) => {
  const { productId } = req.body;
  if (!productId) throw new AppError("Product id is required", 422);

  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $addToSet: { items: productId } },
    { upsert: true, new: true }
  ).populate("items");

  res.status(200).json({ success: true, data: wishlist.items });
});

export const removeFromWishlist = catchAsync(async (req, res) => {
  const wishlist = await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { items: req.params.productId } },
    { new: true }
  ).populate("items");

  res.status(200).json({ success: true, data: wishlist?.items || [] });
});
