import { User } from "../models/User.js";
import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { Order } from "../models/Order.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";
import { sanitizeText } from "../utils/sanitize.js";

export const listSuppliers = catchAsync(async (req, res) => {
  const { search = "", country = "", verified, page = 1, limit = 20 } = req.query;
  const query = {
    role: "vendor",
    ...(search
      ? {
          $or: [
            { name: new RegExp(sanitizeText(search), "i") },
            { companyName: new RegExp(sanitizeText(search), "i") },
            { businessType: new RegExp(sanitizeText(search), "i") }
          ]
        }
      : {}),
    ...(country ? { country: new RegExp(sanitizeText(country), "i") } : {}),
    ...(verified !== undefined && verified !== "" ? { verifiedSupplier: String(verified) === "true" } : {})
  };

  const skip = (Number(page) - 1) * Number(limit);
  const [suppliers, total] = await Promise.all([
    User.find(query)
      .select("name companyName country businessType verifiedSupplier createdAt")
      .sort({ verifiedSupplier: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    User.countDocuments(query)
  ]);

  const ids = suppliers.map((item) => item._id);
  const productStats = await Product.aggregate([
    { $match: { createdBy: { $in: ids } } },
    {
      $group: {
        _id: "$createdBy",
        productCount: { $sum: 1 },
        avgRating: { $avg: "$rating" }
      }
    }
  ]);

  const statMap = new Map(productStats.map((item) => [String(item._id), item]));
  const data = suppliers.map((supplier) => {
    const stats = statMap.get(String(supplier._id));
    return {
      ...supplier.toObject(),
      productCount: stats?.productCount || 0,
      avgRating: stats?.avgRating ? Number(stats.avgRating.toFixed(2)) : 0
    };
  });

  return res.status(200).json({
    success: true,
    data: {
      suppliers: data,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    }
  });
});

export const getSupplierStorefront = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { search = "", category, sort = "newest", page = 1, limit = 24 } = req.query;

  const supplier = await User.findOne({ _id: id, role: "vendor" }).select(
    "name companyName email country businessType verifiedSupplier avatar createdAt"
  );
  if (!supplier) throw new AppError("Supplier not found", 404);

  const productQuery = {
    createdBy: supplier._id,
    ...(search
      ? {
          $or: [
            { name: new RegExp(sanitizeText(search), "i") },
            { brand: new RegExp(sanitizeText(search), "i") },
            { keywords: { $in: [new RegExp(sanitizeText(search), "i")] } }
          ]
        }
      : {})
  };

  if (category) {
    const categoryDoc = await Category.findOne({ slug: sanitizeText(category) }).select("_id");
    if (categoryDoc) {
      productQuery.category = categoryDoc._id;
    }
  }

  let sortQuery = { createdAt: -1 };
  if (sort === "priceAsc") sortQuery = { price: 1 };
  if (sort === "priceDesc") sortQuery = { price: -1 };
  if (sort === "popular") sortQuery = { reviewsCount: -1, rating: -1 };
  if (sort === "bestRated") sortQuery = { rating: -1, reviewsCount: -1 };

  const skip = (Number(page) - 1) * Number(limit);
  const [products, totalProducts, orderStats] = await Promise.all([
    Product.find(productQuery).populate("category", "name slug").sort(sortQuery).skip(skip).limit(Number(limit)),
    Product.countDocuments(productQuery),
    Order.aggregate([
      { $unwind: "$items" },
      { $match: { "items.vendor": supplier._id } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalUnits: { $sum: "$items.quantity" }
        }
      }
    ])
  ]);

  return res.status(200).json({
    success: true,
    data: {
      supplier,
      stats: {
        totalProducts,
        totalOrders: orderStats[0]?.totalOrders || 0,
        totalUnitsSold: orderStats[0]?.totalUnits || 0
      },
      products,
      pagination: {
        page: Number(page),
        pages: Math.ceil(totalProducts / Number(limit)),
        total: totalProducts
      }
    }
  });
});
