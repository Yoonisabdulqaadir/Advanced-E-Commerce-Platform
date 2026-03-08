import { Review } from "../models/Review.js";
import { Product } from "../models/Product.js";
import { Order } from "../models/Order.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";
import { sanitizeText } from "../utils/sanitize.js";

export const listReviewsByProduct = catchAsync(async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId })
    .populate("user", "name avatar")
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: reviews });
});

export const createReview = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) throw new AppError("Product not found", 404);

  const hasPurchased = await Order.exists({
    user: req.user._id,
    "items.product": product._id,
    status: { $in: ["processing", "shipped", "delivered"] }
  });

  const review = await Review.create({
    user: req.user._id,
    product: product._id,
    rating: Number(req.body.rating),
    comment: sanitizeText(req.body.comment),
    images: req.body.images || [],
    verifiedPurchase: Boolean(hasPurchased)
  });

  const stats = await Review.aggregate([
    { $match: { product: product._id } },
    { $group: { _id: "$product", avg: { $avg: "$rating" }, count: { $sum: 1 } } }
  ]);
  product.rating = stats[0]?.avg || 0;
  product.reviewsCount = stats[0]?.count || 0;
  await product.save();

  res.status(201).json({ success: true, data: review });
});

export const voteReview = catchAsync(async (req, res) => {
  const { action } = req.body;
  if (!["helpful", "unhelpful"].includes(action)) {
    throw new AppError("Invalid vote action", 422);
  }

  const review = await Review.findById(req.params.reviewId);
  if (!review) throw new AppError("Review not found", 404);

  if (action === "helpful") review.helpfulCount += 1;
  if (action === "unhelpful") review.unhelpfulCount += 1;
  await review.save();

  res.status(200).json({ success: true, data: review });
});
