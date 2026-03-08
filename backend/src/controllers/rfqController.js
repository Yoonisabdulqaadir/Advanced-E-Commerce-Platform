import { RFQ } from "../models/RFQ.js";
import { Product } from "../models/Product.js";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/appError.js";
import { sanitizeText } from "../utils/sanitize.js";

function ensureRfqAccess(rfq, user) {
  if (user.role === "admin") return true;
  if (user.role === "vendor" && String(rfq.supplier) === String(user._id)) return true;
  if (user.role === "customer" && String(rfq.buyer) === String(user._id)) return true;
  return false;
}

export const createRfq = catchAsync(async (req, res) => {
  const product = await Product.findById(req.body.productId).select("_id name createdBy");
  if (!product) throw new AppError("Product not found", 404);
  if (!product.createdBy) throw new AppError("This product has no supplier linked", 422);
  if (String(product.createdBy) === String(req.user._id)) {
    throw new AppError("You cannot create RFQ for your own product", 422);
  }

  const rfq = await RFQ.create({
    buyer: req.user._id,
    supplier: product.createdBy,
    product: product._id,
    quantity: Number(req.body.quantity || 1),
    targetPrice: req.body.targetPrice !== undefined ? Number(req.body.targetPrice) : undefined,
    message: sanitizeText(req.body.message)
  });

  const populated = await RFQ.findById(rfq._id)
    .populate("product", "name slug images moq unit")
    .populate("buyer", "name email companyName")
    .populate("supplier", "name email companyName verifiedSupplier");

  return res.status(201).json({ success: true, data: populated });
});

export const listMyRfqs = catchAsync(async (req, res) => {
  const rfqs = await RFQ.find({ buyer: req.user._id })
    .populate("product", "name slug images")
    .populate("supplier", "name companyName country verifiedSupplier")
    .sort({ createdAt: -1 });

  return res.status(200).json({ success: true, data: rfqs });
});

export const listSupplierRfqs = catchAsync(async (req, res) => {
  const query = req.user.role === "admin" ? {} : { supplier: req.user._id };
  const rfqs = await RFQ.find(query)
    .populate("product", "name slug images")
    .populate("buyer", "name companyName country")
    .populate("supplier", "name companyName country verifiedSupplier")
    .sort({ createdAt: -1 });

  return res.status(200).json({ success: true, data: rfqs });
});

export const updateRfqStatus = catchAsync(async (req, res) => {
  const rfq = await RFQ.findById(req.params.id);
  if (!rfq) throw new AppError("RFQ not found", 404);
  if (!ensureRfqAccess(rfq, req.user)) throw new AppError("Not authorized for this RFQ", 403);

  const nextStatus = req.body.status;
  if (req.user.role === "customer" && !["accepted", "rejected", "cancelled", "closed"].includes(nextStatus)) {
    throw new AppError("Buyers can only accept, reject, cancel, or close RFQ", 403);
  }

  rfq.status = nextStatus;
  await rfq.save();

  return res.status(200).json({ success: true, data: rfq });
});

export const respondToRfq = catchAsync(async (req, res) => {
  const rfq = await RFQ.findById(req.params.id);
  if (!rfq) throw new AppError("RFQ not found", 404);
  if (!ensureRfqAccess(rfq, req.user) || (req.user.role !== "vendor" && req.user.role !== "admin")) {
    throw new AppError("Only supplier can respond to this RFQ", 403);
  }

  rfq.response = {
    message: req.body.message ? sanitizeText(req.body.message) : rfq.response?.message,
    quotedPrice: req.body.quotedPrice !== undefined ? Number(req.body.quotedPrice) : rfq.response?.quotedPrice,
    leadTimeDays: req.body.leadTimeDays !== undefined ? Number(req.body.leadTimeDays) : rfq.response?.leadTimeDays,
    respondedAt: new Date()
  };
  rfq.status = "quoted";
  await rfq.save();

  const populated = await RFQ.findById(rfq._id)
    .populate("product", "name slug images")
    .populate("buyer", "name companyName country")
    .populate("supplier", "name companyName country verifiedSupplier");

  return res.status(200).json({ success: true, data: populated });
});
