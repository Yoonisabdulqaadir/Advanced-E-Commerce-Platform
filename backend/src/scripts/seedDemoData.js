import mongoose from "mongoose";
import { env } from "../config/env.js";
import { User } from "../models/User.js";
import { Product } from "../models/Product.js";
import { Order } from "../models/Order.js";
import { Coupon } from "../models/Coupon.js";
import { Review } from "../models/Review.js";

const demoUsers = [
  { name: "Ayaan Ahmed", email: "ayaan@example.com", role: "customer", country: "Somalia" },
  { name: "Nora Osman", email: "nora@example.com", role: "customer", country: "Kenya" },
  { name: "Abdi Farah", email: "abdi@example.com", role: "customer", country: "Ethiopia" },
  { name: "Sahal Ali", email: "sahal@example.com", role: "customer", country: "Somalia" },
  {
    name: "Vendor One",
    email: "vendor1@example.com",
    role: "vendor",
    country: "China",
    companyName: "Global Source Ltd",
    businessType: "Manufacturer",
    verifiedSupplier: true
  },
  {
    name: "Vendor Two",
    email: "vendor2@example.com",
    role: "vendor",
    country: "Turkey",
    companyName: "Anatolia Trade Co",
    businessType: "Wholesaler",
    verifiedSupplier: false
  }
];

const demoCoupons = [
  { code: "WELCOME10", type: "percentage", value: 10, minPurchase: 50, days: 60 },
  { code: "SAVE25", type: "flat", value: 25, minPurchase: 150, days: 60 },
  { code: "FLASH15", type: "percentage", value: 15, minPurchase: 100, days: 15 }
];

function randomFrom(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

async function seedDemoData() {
  await mongoose.connect(env.mongoUri);

  const users = [];
  for (const item of demoUsers) {
    let user = await User.findOne({ email: item.email }).select("+password");
    if (!user) {
      user = new User({
        name: item.name,
        email: item.email,
        role: item.role,
        country: item.country,
        companyName: item.companyName,
        businessType: item.businessType,
        verifiedSupplier: Boolean(item.verifiedSupplier),
        emailVerified: true,
        isActive: true,
        password: "User@12345"
      });
    } else {
      user.name = item.name;
      user.role = item.role;
      user.country = item.country;
      user.companyName = item.companyName;
      user.businessType = item.businessType;
      user.verifiedSupplier = Boolean(item.verifiedSupplier);
      user.emailVerified = true;
      user.isActive = true;
      user.password = "User@12345";
    }
    if (!user.country) user.country = item.country;
    if (item.role === "vendor") {
      user.companyName = item.companyName;
      user.businessType = item.businessType;
      user.verifiedSupplier = Boolean(item.verifiedSupplier);
    }
    await user.save();
    users.push(user);
  }

  const products = await Product.find().limit(100);
  if (!products.length) {
    throw new Error("No products found. Run seed:store first.");
  }

  const customerUsers = users.filter((user) => user.role === "customer");

  await Order.deleteMany({ user: { $in: customerUsers.map((user) => user._id) } });

  const createdOrders = [];
  for (const customer of customerUsers) {
    const orderCount = randomInt(2, 4);
    for (let i = 0; i < orderCount; i += 1) {
      const itemCount = randomInt(1, 3);
      const pickedProducts = Array.from({ length: itemCount }).map(() => randomFrom(products));
      const orderItems = pickedProducts.map((product) => {
        const quantity = randomInt(1, 2);
        return {
          product: product._id,
          name: product.name,
          image: product.images[0],
          price: product.discountPrice || product.price,
          quantity,
          vendor: product.createdBy
        };
      });

      const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
      const shipping = subtotal > 150 ? 0 : 12;
      const tax = subtotal * 0.08;
      const total = subtotal + shipping + tax;
      const status = randomFrom(["pending", "processing", "shipped", "delivered"]);

      const order = await Order.create({
        user: customer._id,
        items: orderItems,
        subtotal,
        tax,
        shipping,
        total,
        shippingAddress: {
          fullName: customer.name,
          email: customer.email,
          phone: "0612345678",
          address: "Mogadishu, KM4",
          city: "Mogadishu",
          country: "Somalia",
          postalCode: "252"
        },
        paymentMethod: randomFrom(["stripe", "paypal", "cod"]),
        paymentStatus: randomFrom(["paid", "pending"]),
        status
      });

      createdOrders.push(order);
    }
  }

  for (const coupon of demoCoupons) {
    await Coupon.findOneAndUpdate(
      { code: coupon.code },
      {
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        minPurchase: coupon.minPurchase,
        expiresAt: new Date(Date.now() + coupon.days * 24 * 60 * 60 * 1000),
        isActive: true
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  await Review.deleteMany({ user: { $in: customerUsers.map((user) => user._id) } });
  for (const product of products.slice(0, 12)) {
    for (const customer of customerUsers.slice(0, 3)) {
      await Review.create({
        user: customer._id,
        product: product._id,
        rating: randomInt(4, 5),
        comment: randomFrom([
          "Very good quality and fast shipping.",
          "Excellent product, exactly as described.",
          "Value for money. Will buy again.",
          "Satisfied with performance and packaging."
        ]),
        verifiedPurchase: true
      });
    }
  }

  const ratingStats = await Review.aggregate([
    { $group: { _id: "$product", avg: { $avg: "$rating" }, count: { $sum: 1 } } }
  ]);
  for (const stat of ratingStats) {
    await Product.findByIdAndUpdate(stat._id, {
      rating: stat.avg,
      reviewsCount: stat.count
    });
  }

  // eslint-disable-next-line no-console
  console.log(`Seeded demo users: ${users.length}`);
  // eslint-disable-next-line no-console
  console.log(`Seeded demo orders: ${createdOrders.length}`);
  // eslint-disable-next-line no-console
  console.log(`Seeded demo coupons: ${demoCoupons.length}`);
  // eslint-disable-next-line no-console
  console.log("Demo user password: User@12345");

  await mongoose.disconnect();
}

seedDemoData()
  .then(() => process.exit(0))
  .catch(async (error) => {
    // eslint-disable-next-line no-console
    console.error("Failed to seed demo data:", error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
