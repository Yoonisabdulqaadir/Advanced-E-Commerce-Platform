import { User } from "../models/User.js";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";

export const getDashboardMetrics = catchAsync(async (_req, res) => {
  const [totalUsers, totalOrders, totalProducts, totalCategories, revenueAgg, lowStockProducts] = await Promise.all([
    User.countDocuments(),
    Order.countDocuments(),
    Product.countDocuments(),
    Category.countDocuments(),
    Order.aggregate([{ $group: { _id: null, totalRevenue: { $sum: "$total" } } }]),
    Product.countDocuments({ stock: { $lte: 10 } })
  ]);

  const totalRevenue = revenueAgg[0]?.totalRevenue || 0;

  const monthlyRevenue = await Order.aggregate([
    {
      $group: {
        _id: { $month: "$createdAt" },
        revenue: { $sum: "$total" },
        orders: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const bestSellingProducts = await Order.aggregate([
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        sold: { $sum: "$items.quantity" }
      }
    },
    {
      $lookup: {
        from: "products",
        localField: "_id",
        foreignField: "_id",
        as: "product"
      }
    },
    { $unwind: { path: "$product", preserveNullAndEmptyArrays: true } },
    {
      $project: {
        _id: 1,
        sold: 1,
        name: "$product.name"
      }
    },
    { $sort: { sold: -1 } },
    { $limit: 10 }
  ]);

  const categoryDistribution = await Product.aggregate([
    {
      $lookup: {
        from: "categories",
        localField: "category",
        foreignField: "_id",
        as: "categoryDoc"
      }
    },
    { $unwind: { path: "$categoryDoc", preserveNullAndEmptyArrays: true } },
    {
      $group: {
        _id: "$categoryDoc.name",
        count: { $sum: 1 }
      }
    },
    { $sort: { count: -1 } }
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalRevenue,
      totalUsers,
      totalOrders,
      totalProducts,
      totalCategories,
      lowStockProducts,
      monthlyRevenue,
      bestSellingProducts,
      categoryDistribution
    }
  });
});

export const listUsers = catchAsync(async (req, res) => {
  const { search = "", role, page = 1, limit = 20 } = req.query;
  const query = {
    ...(search
      ? {
          $or: [{ name: new RegExp(search, "i") }, { email: new RegExp(search, "i") }]
        }
      : {}),
    ...(role ? { role } : {})
  };

  const skip = (Number(page) - 1) * Number(limit);
  const [users, total] = await Promise.all([
    User.find(query).select("-password -refreshToken -resetToken -resetTokenExpires").sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    User.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    data: {
      users,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    }
  });
});

export const updateUserRole = catchAsync(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    {
      new: true,
      runValidators: true
    }
  ).select("-password -refreshToken -resetToken -resetTokenExpires");

  res.status(200).json({ success: true, data: user });
});

export const updateSupplierVerification = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  if (user.role !== "vendor") throw new AppError("Only supplier accounts can be verified", 422);

  user.verifiedSupplier = Boolean(req.body.verifiedSupplier);
  await user.save();

  const safeUser = user.toObject();
  delete safeUser.password;
  delete safeUser.refreshToken;
  delete safeUser.resetToken;
  delete safeUser.resetTokenExpires;

  res.status(200).json({ success: true, data: safeUser });
});
