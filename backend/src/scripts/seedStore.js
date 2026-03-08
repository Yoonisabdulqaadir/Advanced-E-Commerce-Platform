import mongoose from "mongoose";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { Category } from "../models/Category.js";
import { Product } from "../models/Product.js";

const categories = [
  { name: "Electronics", slug: "electronics", order: 1 },
  { name: "Clothing", slug: "clothing", order: 2 },
  { name: "Shoes", slug: "shoes", order: 3 },
  { name: "Phones", slug: "phones", order: 4 },
  { name: "Computers", slug: "computers", order: 5 },
  { name: "Accessories", slug: "accessories", order: 6 }
];

const products = [
  {
    name: "AeroSmart Noise-Canceling Headphones",
    slug: "aerosmart-noise-canceling-headphones",
    description: "Immersive sound, adaptive noise cancellation, and 32-hour battery life.",
    price: 249,
    discountPrice: 199,
    brand: "AeroSmart",
    category: "electronics",
    stock: 27,
    rating: 4.7,
    reviewsCount: 189,
    isFeatured: true
  },
  {
    name: "ZenSound Portable Speaker",
    slug: "zensound-portable-speaker",
    description: "Water-resistant speaker with deep bass and 20-hour playback.",
    price: 129,
    discountPrice: 99,
    brand: "ZenSound",
    category: "electronics",
    stock: 53,
    rating: 4.4,
    reviewsCount: 118
  },
  {
    name: "Vision 4K Smart TV 55-inch",
    slug: "vision-4k-smart-tv-55-inch",
    description: "Ultra HD smart TV with HDR support and voice assistant integration.",
    price: 749,
    discountPrice: 679,
    brand: "Vision",
    category: "electronics",
    stock: 19,
    rating: 4.6,
    reviewsCount: 94
  },
  {
    name: "UrbanFlex Oversized Hoodie",
    slug: "urbanflex-oversized-hoodie",
    description: "Soft brushed interior and premium cotton blend for everyday wear.",
    price: 89,
    discountPrice: 69,
    brand: "UrbanFlex",
    category: "clothing",
    stock: 101,
    rating: 4.3,
    reviewsCount: 75
  },
  {
    name: "UrbanFlex Slim Fit Shirt",
    slug: "urbanflex-slim-fit-shirt",
    description: "Breathable slim-fit shirt for office and casual wear.",
    price: 59,
    discountPrice: 45,
    brand: "UrbanFlex",
    category: "clothing",
    stock: 124,
    rating: 4.0,
    reviewsCount: 82
  },
  {
    name: "WinterShield Puffer Jacket",
    slug: "wintershield-puffer-jacket",
    description: "Insulated puffer jacket with lightweight warmth and weather protection.",
    price: 159,
    discountPrice: 129,
    brand: "WinterShield",
    category: "clothing",
    stock: 39,
    rating: 4.6,
    reviewsCount: 115
  },
  {
    name: "Vertex Pro Running Shoes",
    slug: "vertex-pro-running-shoes",
    description: "Featherweight comfort with responsive cushioning for daily training.",
    price: 139,
    discountPrice: 109,
    brand: "Vertex",
    category: "shoes",
    stock: 64,
    rating: 4.5,
    reviewsCount: 312,
    isFeatured: true
  },
  {
    name: "StormGuard Hiking Boots",
    slug: "stormguard-hiking-boots",
    description: "All-weather hiking boots built for stability and long-distance support.",
    price: 179,
    discountPrice: 149,
    brand: "StormGuard",
    category: "shoes",
    stock: 34,
    rating: 4.7,
    reviewsCount: 123
  },
  {
    name: "UrbanStride Casual Loafers",
    slug: "urbanstride-casual-loafers",
    description: "Everyday comfort loafers with soft foam insole.",
    price: 99,
    discountPrice: 79,
    brand: "UrbanStride",
    category: "shoes",
    stock: 77,
    rating: 4.1,
    reviewsCount: 66
  },
  {
    name: "Fold X Pro Smartphone",
    slug: "fold-x-pro-smartphone",
    description: "Next-generation foldable phone with flagship camera and AI features.",
    price: 1199,
    discountPrice: 1099,
    brand: "FoldX",
    category: "phones",
    stock: 22,
    rating: 4.6,
    reviewsCount: 251,
    isFeatured: true
  },
  {
    name: "Pulse G8 Android Phone",
    slug: "pulse-g8-android-phone",
    description: "Fast 5G smartphone with cinematic display and long-life battery.",
    price: 699,
    discountPrice: 619,
    brand: "Pulse",
    category: "phones",
    stock: 45,
    rating: 4.4,
    reviewsCount: 132
  },
  {
    name: "Nova Lite Smartphone",
    slug: "nova-lite-smartphone",
    description: "Affordable smartphone with excellent camera and smooth performance.",
    price: 399,
    discountPrice: 349,
    brand: "Nova",
    category: "phones",
    stock: 62,
    rating: 4.1,
    reviewsCount: 173
  },
  {
    name: "Nimbus 15 Ultrabook",
    slug: "nimbus-15-ultrabook",
    description: "Ultra-thin performance laptop built for creators and professionals.",
    price: 1499,
    discountPrice: 1349,
    brand: "Nimbus",
    category: "computers",
    stock: 13,
    rating: 4.8,
    reviewsCount: 88,
    isFeatured: true
  },
  {
    name: "Titan Desktop Workstation",
    slug: "titan-desktop-workstation",
    description: "High-performance desktop for rendering, editing, and heavy workloads.",
    price: 1899,
    brand: "Titan",
    category: "computers",
    stock: 11,
    rating: 4.8,
    reviewsCount: 39
  },
  {
    name: "KeyPro Mechanical Keyboard",
    slug: "keypro-mechanical-keyboard",
    description: "RGB mechanical keyboard with hot-swappable switches.",
    price: 129,
    discountPrice: 99,
    brand: "KeyPro",
    category: "computers",
    stock: 58,
    rating: 4.5,
    reviewsCount: 158
  },
  {
    name: "Luma Glass Smartwatch",
    slug: "luma-glass-smartwatch",
    description: "Track health, workouts, and notifications with a luminous AMOLED display.",
    price: 299,
    discountPrice: 259,
    brand: "Luma",
    category: "accessories",
    stock: 42,
    rating: 4.4,
    reviewsCount: 96,
    isFeatured: true
  },
  {
    name: "Luma Leather Crossbody Bag",
    slug: "luma-leather-crossbody-bag",
    description: "Premium leather crossbody bag with minimalist premium finish.",
    price: 119,
    discountPrice: 95,
    brand: "Luma",
    category: "accessories",
    stock: 68,
    rating: 4.3,
    reviewsCount: 110
  },
  {
    name: "TimeX Classic Wrist Watch",
    slug: "timex-classic-wrist-watch",
    description: "Classic timepiece with sapphire glass and stainless steel strap.",
    price: 229,
    discountPrice: 189,
    brand: "TimeX",
    category: "accessories",
    stock: 37,
    rating: 4.6,
    reviewsCount: 144
  }
];

const defaultImage = "https://res.cloudinary.com/demo/image/upload/v1693278802/samples/ecommerce/analog-classic.jpg";

async function seedStore() {
  await mongoose.connect(env.mongoUri);

  const admin = await User.findOne({ role: "admin" });

  const categoryMap = new Map();
  for (const category of categories) {
    const doc = await Category.findOneAndUpdate({ slug: category.slug }, category, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true
    });
    categoryMap.set(category.slug, doc._id);
  }

  for (const product of products) {
    await Product.findOneAndUpdate(
      { slug: product.slug },
      {
        ...product,
        category: categoryMap.get(product.category),
        images: [defaultImage],
        moq: product.moq || 10,
        unit: product.unit || "pcs",
        leadTimeDays: product.leadTimeDays || 7,
        readyToShip: product.readyToShip ?? true,
        supplierCountry: product.supplierCountry || "China",
        supplierCity: product.supplierCity || "Guangzhou",
        shippingOptions: product.shippingOptions || ["Sea Freight", "Air Freight"],
        priceTiers: product.priceTiers || [
          { minQty: 10, price: Math.max(1, (product.discountPrice || product.price) * 0.95) },
          { minQty: 100, price: Math.max(1, (product.discountPrice || product.price) * 0.9) }
        ],
        createdBy: admin?._id
      },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
  }

  // eslint-disable-next-line no-console
  console.log(`Seeded ${categories.length} categories and ${products.length} products`);
  await mongoose.disconnect();
}

seedStore()
  .then(() => process.exit(0))
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error("Failed to seed store:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
