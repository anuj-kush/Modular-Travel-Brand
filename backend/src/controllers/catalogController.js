
const Product = require("../models/Product");
const asyncHandler = require("../utils/asyncHandler");

// Convert product name into a URL-friendly slug
const createSlug = (value) => {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

// POST /api/v1/admin/products
const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    slug,
    summary,
    description,
    category,
    audience,
    juniorGender,
    ageRange,
    price,
    compareAtPrice,
    images,
    variants,
    features,
    fabric,
    isFeatured,
  } = req.body;

  if (!name || !category || price === undefined || !variants?.length) {
    return res.status(400).json({
      success: false,
      message: "Name, category, price and at least one variant are required.",
    });
  }

  const productSlug = slug ? createSlug(slug) : createSlug(name);

  const existingProduct = await Product.findOne({ slug: productSlug });

  if (existingProduct) {
    return res.status(409).json({
      success: false,
      message: "A product with this slug already exists.",
    });
  }

  const product = await Product.create({
    name,
    slug: productSlug,
    summary,
    description,
    category,
    audience,
    juniorGender,
    ageRange,
    price,
    compareAtPrice,
    images: images || [],
    variants,
    features: features || [],
    fabric,
    isFeatured: isFeatured || false,
    isActive: true,
  });

  res.status(201).json({
    success: true,
    message: "Product created successfully.",
    product,
  });
});

// PATCH /api/v1/admin/products/:id
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found.",
    });
  }

  const allowedFields = [
    "name",
    "slug",
    "summary",
    "description",
    "category",
    "audience",
    "juniorGender",
    "ageRange",
    "price",
    "compareAtPrice",
    "images",
    "variants",
    "features",
    "fabric",
    "isFeatured",
    "isActive",
  ];

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] =
        field === "slug"
          ? createSlug(req.body[field])
          : req.body[field];
    }
  });

  await product.save();

  res.json({
    success: true,
    message: "Product updated successfully.",
    product,
  });
});

// DELETE /api/v1/admin/products/:id
// This unpublishes the product instead of permanently deleting it.
const unpublishProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found.",
    });
  }

  product.isActive = false;
  await product.save();

  res.json({
    success: true,
    message: "Product unpublished successfully.",
    product,
  });
});

// PATCH /api/v1/admin/variants/:id/stock
const setVariantStock = asyncHandler(async (req, res) => {
  const { stock } = req.body;

  if (
    stock === undefined ||
    !Number.isInteger(Number(stock)) ||
    Number(stock) < 0
  ) {
    return res.status(400).json({
      success: false,
      message: "Stock must be a valid non-negative number.",
    });
  }

  const product = await Product.findOne({
    "variants._id": req.params.id,
  });

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product variant not found.",
    });
  }

  const variant = product.variants.id(req.params.id);

  if (!variant) {
    return res.status(404).json({
      success: false,
      message: "Product variant not found.",
    });
  }

  variant.stock = Number(stock);

  await product.save();

  res.json({
    success: true,
    message: "Variant stock updated successfully.",
    productId: product._id,
    variant,
  });
});

module.exports = {
  createProduct,
  updateProduct,
  unpublishProduct,
  setVariantStock,
};
