import { Category } from "../models/Category.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";
import { sanitizeText } from "../utils/sanitize.js";

export const listCategories = catchAsync(async (_req, res) => {
  const categories = await Category.find().sort({ order: 1, name: 1 });
  res.status(200).json({ success: true, data: categories });
});

export const createCategory = catchAsync(async (req, res) => {
  const payload = {
    name: sanitizeText(req.body.name),
    slug: sanitizeText(req.body.slug),
    parent: req.body.parent || null,
    icon: sanitizeText(req.body.icon),
    image: sanitizeText(req.body.image),
    order: Number(req.body.order) || 0
  };
  const category = await Category.create(payload);
  res.status(201).json({ success: true, data: category });
});

export const updateCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  if (!category) throw new AppError("Category not found", 404);
  res.status(200).json({ success: true, data: category });
});

export const reorderCategories = catchAsync(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) throw new AppError("Invalid reorder payload", 422);

  await Promise.all(
    items.map((item, index) =>
      Category.findByIdAndUpdate(item.id, {
        order: index
      })
    )
  );

  const categories = await Category.find().sort({ order: 1 });
  res.status(200).json({ success: true, data: categories });
});

export const deleteCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError("Category not found", 404);
  res.status(200).json({ success: true, message: "Category deleted" });
});
