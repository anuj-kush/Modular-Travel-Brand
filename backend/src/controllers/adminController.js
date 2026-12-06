
const Order = require("../models/Order");
const User = require("../models/User");
const Product = require("../models/Product");
const Coupon = require("../models/Coupon");
const AuditLog = require("../models/AuditLog");
const asyncHandler = require("../utils/asyncHandler");

// GET /api/v1/admin/dashboard
const dashboard = asyncHandler(async (req, res) => {
  const [
    totalOrders,
    revenueResult,
    totalCustomers,
    totalProducts,
    bestSellerResult,
  ] = await Promise.all([
    Order.countDocuments(),

    Order.aggregate([
      { $match: { orderStatus: { $ne: "cancelled" } } },
      {
        $group: {
          _id: null,
          total: { $sum: "$totalAmount" },
        },
      },
    ]),

    User.countDocuments({ role: "customer" }),

    Product.countDocuments({ isActive: true }),

    Order.aggregate([
      { $match: { orderStatus: { $ne: "cancelled" } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.name",
          quantity: { $sum: "$items.quantity" },
        },
      },
      { $sort: { quantity: -1 } },
      { $limit: 1 },
    ]),
  ]);

  res.json({
    success: true,
    dashboard: {
      totalOrders,
      totalCustomers,
      totalProducts,
      revenue: revenueResult[0]?.total || 0,
      bestSeller: bestSellerResult[0] || null,
    },
  });
});

// GET /api/v1/admin/orders
const listOrders = asyncHandler(async (req, res) => {
  const allowedStatuses = [
    "placed",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const filter = {};

  if (req.query.status) {
    if (!allowedStatuses.includes(req.query.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    filter.orderStatus = req.query.status;
  }

  const orders = await Order.find(filter)
    .populate("user", "name email")
    .populate("items.product", "name slug images")
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    success: true,
    count: orders.length,
    orders,
  });
});

// PATCH /api/v1/admin/orders/:id/status
const updateOrderStatus = asyncHandler(async (req, res) => {
  const allowedStatuses = [
    "placed",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const { status } = req.body;

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid order status.",
    });
  }

  const order = await Order.findById(req.params.id);

  if (!order) {
    return res.status(404).json({
      success: false,
      message: "Order not found.",
    });
  }

  const previousStatus = order.orderStatus;

  order.orderStatus = status;
  await order.save();

  await AuditLog.create({
    actor: req.user._id,
    action: "order.status_change",
    target: String(order._id),
    before: { orderStatus: previousStatus },
    after: { orderStatus: status },
  });

  res.json({
    success: true,
    message: "Order status updated successfully.",
    order,
  });
});

// GET /api/v1/admin/inventory/alerts
const inventoryAlerts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isActive: true })
    .select("name slug variants");

  const alerts = [];

  // Current low-stock threshold: 5 units
  products.forEach((product) => {
    product.variants.forEach((variant) => {
      if (variant.stock <= 5) {
        alerts.push({
          productId: product._id,
          productName: product.name,
          variantId: variant._id,
          sku: variant.sku,
          size: variant.size,
          color: variant.color,
          stock: variant.stock,
          threshold: 5,
        });
      }
    });
  });

  res.json({
    success: true,
    count: alerts.length,
    alerts,
  });
});

// GET /api/v1/admin/customers
const customers = asyncHandler(async (req, res) => {
  const customerList = await User.find({ role: "customer" })
    .select("name email phone createdAt")
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    success: true,
    count: customerList.length,
    customers: customerList,
  });
});

// POST /api/v1/admin/coupons
const createCoupon = asyncHandler(async (req, res) => {
  const { code, type, value, expiresOn } = req.body;

  const couponCode = String(code || "").trim().toUpperCase();
  const couponValue = Number(value);
  const expiryDate = new Date(expiresOn);

  if (
    !couponCode ||
    !["percentage", "fixed"].includes(type) ||
    !Number.isFinite(couponValue) ||
    couponValue < 1 ||
    (type === "percentage" && couponValue > 90) ||
    !expiresOn ||
    Number.isNaN(expiryDate.getTime()) ||
    expiryDate <= new Date()
  ) {
    return res.status(400).json({
      success: false,
      message:
        "Enter a valid coupon. Percentage discounts must be between 1 and 90, with a future expiry date.",
    });
  }

  const existingCoupon = await Coupon.findOne({ code: couponCode });

  if (existingCoupon) {
    return res.status(409).json({
      success: false,
      message: "Coupon code already exists.",
    });
  }

  const coupon = await Coupon.create({
    code: couponCode,
    type,
    value: couponValue,
    expiresOn: expiryDate,
    active: true,
  });

  await AuditLog.create({
    actor: req.user._id,
    action: "coupon.create",
    target: coupon.code,
    after: coupon.toObject(),
  });

  res.status(201).json({
    success: true,
    message: "Coupon created successfully.",
    coupon,
  });
});

// PATCH /api/v1/admin/coupons/:code
const updateCoupon = asyncHandler(async (req, res) => {
  const couponCode = String(req.params.code).trim().toUpperCase();

  const coupon = await Coupon.findOne({ code: couponCode });

  if (!coupon) {
    return res.status(404).json({
      success: false,
      message: "Coupon not found.",
    });
  }

  const before = coupon.toObject();

  // Only these fields can be updated.
  const { type, value, expiresOn, active } = req.body;

  if (type !== undefined) {
    if (!["percentage", "fixed"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon type.",
      });
    }

    coupon.type = type;
  }

  if (value !== undefined) {
    const numericValue = Number(value);

    if (
      !Number.isFinite(numericValue) ||
      numericValue < 1 ||
      ((type || coupon.type) === "percentage" && numericValue > 90)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid coupon value.",
      });
    }

    coupon.value = numericValue;
  }

  if (expiresOn !== undefined) {
    const expiryDate = new Date(expiresOn);

    if (
      Number.isNaN(expiryDate.getTime()) ||
      expiryDate <= new Date()
    ) {
      return res.status(400).json({
        success: false,
        message: "Expiry date must be in the future.",
      });
    }

    coupon.expiresOn = expiryDate;
  }

  if (active !== undefined) {
    if (typeof active !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Active must be true or false.",
      });
    }

    coupon.active = active;
  }

  await coupon.save();

  await AuditLog.create({
    actor: req.user._id,
    action: "coupon.update",
    target: coupon.code,
    before,
    after: coupon.toObject(),
  });

  res.json({
    success: true,
    message: "Coupon updated successfully.",
    coupon,
  });
});

// GET /api/v1/admin/audit-log
const auditLogs = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find()
    .populate("actor", "name email")
    .sort({ createdAt: -1 })
    .limit(200);

  res.json({
    success: true,
    count: logs.length,
    logs,
  });
});


// GET /api/v1/admin/coupons
const listCoupons = asyncHandler(async (req, res) => {
  const coupons = await Coupon.find()
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({
    success: true,
    count: coupons.length,
    coupons,
  });
});


module.exports = {
  dashboard,
  listOrders,
  updateOrderStatus,
  inventoryAlerts,
  customers,
  listCoupons,
  createCoupon,
  updateCoupon,
  auditLogs,
};
