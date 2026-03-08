import mongoose from "mongoose";

const rfqResponseSchema = new mongoose.Schema(
  {
    message: { type: String, trim: true },
    quotedPrice: { type: Number, min: 0 },
    leadTimeDays: { type: Number, min: 0 },
    respondedAt: Date
  },
  { _id: false }
);

const rfqSchema = new mongoose.Schema(
  {
    buyer: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    targetPrice: { type: Number, min: 0 },
    message: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ["pending", "quoted", "accepted", "rejected", "cancelled", "closed"],
      default: "pending",
      index: true
    },
    response: rfqResponseSchema
  },
  { timestamps: true }
);

export const RFQ = mongoose.model("RFQ", rfqSchema);
