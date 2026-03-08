import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true, unique: true },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 0 },
    discountPrice: { type: Number, min: 0 },
    brand: { type: String, required: true, trim: true },
    keywords: {
      type: [String],
      default: []
    },
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    subcategory: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
    stock: { type: Number, required: true, min: 0, default: 0 },
    moq: { type: Number, min: 1, default: 1 },
    unit: { type: String, default: "piece" },
    leadTimeDays: { type: Number, min: 0, default: 7 },
    readyToShip: { type: Boolean, default: false },
    supplierCountry: { type: String, trim: true },
    supplierCity: { type: String, trim: true },
    shippingOptions: {
      type: [String],
      default: []
    },
    priceTiers: {
      type: [
        {
          minQty: { type: Number, min: 1 },
          price: { type: Number, min: 0 }
        }
      ],
      default: []
    },
    images: {
      type: [String],
      default: []
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewsCount: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" }
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text", brand: "text", keywords: "text" });

export const Product = mongoose.model("Product", productSchema);
