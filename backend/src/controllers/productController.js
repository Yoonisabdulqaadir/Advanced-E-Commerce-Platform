import { Product } from "../models/Product.js";
import { Category } from "../models/Category.js";
import { Review } from "../models/Review.js";
import { InventoryLog } from "../models/InventoryLog.js";
import { User } from "../models/User.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";
import { sanitizeText } from "../utils/sanitize.js";
import { cacheGet, cacheSet } from "../services/cacheService.js";
import { cloudinary } from "../config/cloudinary.js";

const DEFAULT_PRODUCT_IMAGE =
  "https://res.cloudinary.com/demo/image/upload/v1693278802/samples/ecommerce/analog-classic.jpg";

export const listProducts = catchAsync(async (req, res) => {
  const {
    search = "",
    category,
    brand,
    supplier,
    company,
    country,
    verifiedSupplier,
    readyToShip,
    minMoq,
    maxMoq,
    minRating,
    minPrice,
    maxPrice,
    sort = "relevance",
    page = 1,
    limit = 12
  } = req.query;

  const cacheKey = `products:${JSON.stringify(req.query)}`;
  const cached = await cacheGet(cacheKey);
  if (cached) {
    return res.status(200).json(cached);
  }

  const query = {};
  if (search) {
    query.$text = { $search: search };
  }
  if (category) {
    const categoryDoc = await Category.findOne({ slug: category });
    if (categoryDoc) query.category = categoryDoc._id;
  }
  if (brand) query.brand = new RegExp(brand, "i");
  if (country) query.supplierCountry = new RegExp(country, "i");
  if (readyToShip !== undefined && readyToShip !== "") {
    query.readyToShip = String(readyToShip) === "true";
  }
  if (minRating) {
    query.rating = {
      ...(query.rating || {}),
      $gte: Number(minRating)
    };
  }
  if (minMoq || maxMoq) {
    query.moq = {
      ...(minMoq ? { $gte: Number(minMoq) } : {}),
      ...(maxMoq ? { $lte: Number(maxMoq) } : {})
    };
  }
  if (minPrice || maxPrice) {
    query.price = {
      ...(minPrice ? { $gte: Number(minPrice) } : {}),
      ...(maxPrice ? { $lte: Number(maxPrice) } : {})
    };
  }

  if (supplier || company || verifiedSupplier === "true") {
    const supplierQuery = {
      role: "vendor",
      ...(supplier ? { name: new RegExp(supplier, "i") } : {}),
      ...(company ? { companyName: new RegExp(company, "i") } : {}),
      ...(verifiedSupplier === "true" ? { verifiedSupplier: true } : {})
    };

    const suppliers = await User.find(supplierQuery).select("_id");
    query.createdBy = { $in: suppliers.map((item) => item._id) };
  }

  let sortQuery = { score: { $meta: "textScore" }, createdAt: -1 };
  if (!search) {
    sortQuery = { createdAt: -1 };
  }
  if (sort === "newest") sortQuery = { createdAt: -1 };
  if (sort === "priceAsc") sortQuery = { price: 1 };
  if (sort === "priceDesc") sortQuery = { price: -1 };
  if (sort === "popular") sortQuery = { reviewsCount: -1, rating: -1 };
  if (sort === "bestRated") sortQuery = { rating: -1, reviewsCount: -1 };

  const skip = (Number(page) - 1) * Number(limit);

  const [products, total] = await Promise.all([
    Product.find(query)
      .populate("category", "name slug")
      .populate("createdBy", "name companyName country verifiedSupplier")
      .sort(sortQuery)
      .skip(skip)
      .limit(Number(limit)),
    Product.countDocuments(query)
  ]);

  const response = {
    success: true,
    data: {
      products,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    }
  };

  await cacheSet(cacheKey, response, 120);
  res.status(200).json(response);
});

export const getProductBySlug = catchAsync(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug })
    .populate("category", "name slug")
    .populate("createdBy", "name companyName country verifiedSupplier");
  if (!product) throw new AppError("Product not found", 404);

  const reviews = await Review.find({ product: product._id }).populate("user", "name avatar").sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: {
      ...product.toObject(),
      reviews
    }
  });
});

export const getFeaturedProducts = catchAsync(async (_req, res) => {
  const products = await Product.find({ isFeatured: true })
    .sort({ createdAt: -1 })
    .limit(8)
    .populate("category", "name slug")
    .populate("createdBy", "name companyName country verifiedSupplier");
  res.status(200).json({ success: true, data: products });
});

export const createProduct = catchAsync(async (req, res) => {
  const images = req.body.images?.length ? req.body.images : [DEFAULT_PRODUCT_IMAGE];
  const payload = {
    name: sanitizeText(req.body.name),
    slug: sanitizeText(req.body.slug),
    description: sanitizeText(req.body.description),
    price: Number(req.body.price),
    discountPrice: req.body.discountPrice ? Number(req.body.discountPrice) : undefined,
    brand: sanitizeText(req.body.brand),
    keywords: Array.isArray(req.body.keywords) ? req.body.keywords.map((item) => sanitizeText(item)) : [],
    category: req.body.category,
    subcategory: req.body.subcategory,
    stock: Number(req.body.stock || 0),
    moq: Number(req.body.moq || 1),
    unit: sanitizeText(req.body.unit) || "piece",
    leadTimeDays: Number(req.body.leadTimeDays || 7),
    readyToShip: Boolean(req.body.readyToShip),
    supplierCountry: sanitizeText(req.body.supplierCountry) || req.user.country || "",
    supplierCity: sanitizeText(req.body.supplierCity),
    shippingOptions: Array.isArray(req.body.shippingOptions) ? req.body.shippingOptions.map((item) => sanitizeText(item)) : [],
    priceTiers: Array.isArray(req.body.priceTiers)
      ? req.body.priceTiers.map((tier) => ({
          minQty: Number(tier.minQty),
          price: Number(tier.price)
        }))
      : [],
    images,
    isFeatured: Boolean(req.body.isFeatured),
    createdBy: req.user._id
  };
  const product = await Product.create(payload);
  await InventoryLog.create({
    product: product._id,
    change: product.stock,
    reason: "Initial stock",
    performedBy: req.user._id
  });

  res.status(201).json({ success: true, data: product });
});

export const updateProduct = catchAsync(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) throw new AppError("Product not found", 404);

  const previousStock = product.stock;
  Object.assign(product, req.body);
  await product.save();

  if (req.body.stock !== undefined && Number(req.body.stock) !== previousStock) {
    await InventoryLog.create({
      product: product._id,
      change: Number(req.body.stock) - previousStock,
      reason: "Manual stock update",
      performedBy: req.user._id
    });
  }

  res.status(200).json({ success: true, data: product });
});

export const deleteProduct = catchAsync(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw new AppError("Product not found", 404);
  res.status(200).json({ success: true, message: "Product deleted" });
});

export const uploadProductImages = catchAsync(async (req, res) => {
  if (!req.files || !req.files.length) throw new AppError("No image files uploaded", 400);

  if (!cloudinary.config().cloud_name) {
    const fallback = req.files.map(() => DEFAULT_PRODUCT_IMAGE);
    return res.status(200).json({ success: true, data: fallback });
  }

  const uploads = await Promise.all(
    req.files.map(
      (file) =>
        new Promise((resolve, reject) => {
          cloudinary.uploader
            .upload_stream({ folder: "novacart/products" }, (error, result) => {
              if (error) reject(error);
              else resolve(result.secure_url);
            })
            .end(file.buffer);
        })
    )
  );

  return res.status(200).json({ success: true, data: uploads });
});

export const getSearchSuggestions = catchAsync(async (req, res) => {
  const q = sanitizeText(req.query.q || "");
  if (!q || q.length < 2) {
    return res.status(200).json({ success: true, data: [] });
  }

  const [products, categories, suppliers] = await Promise.all([
    Product.find({ name: new RegExp(q, "i") }).limit(6).select("name slug"),
    Category.find({ name: new RegExp(q, "i") }).limit(4).select("name slug"),
    User.find({
      role: "vendor",
      $or: [{ name: new RegExp(q, "i") }, { companyName: new RegExp(q, "i") }]
    })
      .limit(4)
      .select("name companyName _id")
  ]);

  const suggestions = [
    ...products.map((item) => ({ type: "product", label: item.name, value: item.slug })),
    ...categories.map((item) => ({ type: "category", label: item.name, value: item.slug })),
    ...suppliers.map((item) => ({ type: "supplier", label: item.companyName || item.name, value: item._id }))
  ];

  return res.status(200).json({ success: true, data: suggestions });
});

export const listSupplierProducts = catchAsync(async (req, res) => {
  const products = await Product.find({ createdBy: req.params.supplierId })
    .populate("category", "name slug")
    .populate("createdBy", "name companyName country verifiedSupplier")
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: products });
});
