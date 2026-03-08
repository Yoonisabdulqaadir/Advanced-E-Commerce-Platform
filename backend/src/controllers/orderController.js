import mongoose from "mongoose";
import { Order } from "../models/Order.js";
import { Product } from "../models/Product.js";
import { Coupon } from "../models/Coupon.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";
import { createStripePaymentIntent, createPayPalOrder } from "../services/paymentService.js";
import { sendOrderConfirmationEmail } from "../services/emailService.js";

function calculateTotals(items, coupon) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shipping = subtotal > 150 ? 0 : 12;
  const tax = subtotal * 0.08;
  let discount = 0;

  if (coupon) {
    discount = coupon.type === "percentage" ? (subtotal * coupon.value) / 100 : Math.min(subtotal, coupon.value);
  }

  const total = Math.max(0, subtotal + tax + shipping - discount);
  return { subtotal, tax, shipping, discount, total };
}

export const checkout = catchAsync(async (req, res) => {
  const { items, shippingAddress, paymentMethod, couponCode } = req.body;
  if (!items?.length) throw new AppError("Cart is empty", 422);

  const productIds = items.map((item) => new mongoose.Types.ObjectId(item.product));
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((product) => [product._id.toString(), product]));

  const orderItems = items.map((item) => {
    const product = productMap.get(item.product);
    if (!product) throw new AppError("Product not found in cart", 404);
    if (product.stock < Number(item.quantity)) {
      throw new AppError(`Insufficient stock for ${product.name}`, 400);
    }
    return {
      product: product._id,
      name: product.name,
      image: product.images[0],
      price: product.discountPrice || product.price,
      quantity: Number(item.quantity),
      vendor: product.createdBy
    };
  });

  let couponDoc = null;
  if (couponCode) {
    couponDoc = await Coupon.findOne({ code: couponCode.toUpperCase(), isActive: true });
    if (!couponDoc) throw new AppError("Coupon not found", 404);
    if (couponDoc.expiresAt < new Date()) throw new AppError("Coupon expired", 400);
  }

  const totals = calculateTotals(orderItems, couponDoc);
  if (couponDoc && totals.subtotal < couponDoc.minPurchase) {
    throw new AppError("Coupon minimum purchase requirement not met", 400);
  }

  if (paymentMethod === "stripe") {
    await createStripePaymentIntent({
      amount: totals.total,
      metadata: { userId: req.user._id.toString() }
    }).catch(() => null);
  }
  if (paymentMethod === "paypal") {
    await createPayPalOrder().catch(() => null);
  }

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    subtotal: totals.subtotal,
    tax: totals.tax,
    shipping: totals.shipping,
    total: totals.total,
    coupon: couponDoc ? { code: couponDoc.code, amount: totals.discount } : undefined,
    shippingAddress,
    paymentMethod,
    paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
    status: "pending"
  });

  await Promise.all(
    orderItems.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.quantity }
      })
    )
  );

  if (couponDoc) {
    couponDoc.usedCount += 1;
    await couponDoc.save();
  }

  await sendOrderConfirmationEmail(req.user.email, order).catch(() => null);

  res.status(201).json({ success: true, data: order });
});

export const listMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: orders });
});

export const listOrders = catchAsync(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;
  const query = {};
  if (status) query.status = status;
  const skip = (Number(page) - 1) * Number(limit);

  const [orders, total] = await Promise.all([
    Order.find(query).populate("user", "name email role").sort({ createdAt: -1 }).skip(skip).limit(Number(limit)),
    Order.countDocuments(query)
  ]);

  res.status(200).json({
    success: true,
    data: {
      orders,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    }
  });
});

export const updateOrderStatus = catchAsync(async (req, res) => {
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    {
      new: true,
      runValidators: true
    }
  );
  if (!order) throw new AppError("Order not found", 404);
  res.status(200).json({ success: true, data: order });
});

export const refundOrder = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError("Order not found", 404);

  order.paymentStatus = "refunded";
  order.status = "cancelled";
  await order.save();

  await Promise.all(
    order.items.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity }
      })
    )
  );

  res.status(200).json({ success: true, message: "Refund processed", data: order });
});
