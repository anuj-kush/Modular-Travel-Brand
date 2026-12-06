
const mongoose = require("mongoose");
require("./Category");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    summary: {
      type: String,
      default: "",
    },
    description: {
      type: String,
      required: true,
    },
    audience: {
      type: String,
      enum: ["men", "women", "junior"],
      required: true,
    },
    juniorGender: {
      type: String,
      enum: ["boys", "girls"],
      default: null,
    },
    ageRange: {
      type: String,
      enum: [
        "6-12 months",
        "1-2 years",
        "3-5 years",
        "5-10 years",
        "11-16 years",
      ],
      default: null,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    compareAtPrice: {
      type: Number,
      min: 0,
    },
    images: [
      {
        url: { type: String, required: true },
        alt: String,
      },
    ],
    variants: [
      {
        sku: { type: String, required: true },
        size: { type: String, required: true },
        color: { type: String, required: true },
        stock: { type: Number, default: 0, min: 0 },
      },
    ],
    features: [String],
    fabric: String,
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

productSchema.index({ name: "text", description: "text" });

module.exports = mongoose.model("Product", productSchema);
