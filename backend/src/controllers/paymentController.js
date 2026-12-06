const crypto = require("crypto");
const Razorpay = require("razorpay");
const Order = require("../models/Order");
const asyncHandler = require("../utils/asyncHandler");

const createIntent = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ orderId: req.params.orderId });
  if (!order) return res.status(404).json({ error: { code: "ORDER_NOT_FOUND", message: "Order not found." } });
  if (req.user && order.user && !order.user.equals(req.user._id)) return res.status(403).json({ error: { code: "AUTH_FORBIDDEN", message: "You cannot pay for this order." } });
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return res.status(503).json({ error: { code: "PAYMENT_NOT_CONFIGURED", message: "Online payments are not configured yet." } });
  const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  const paymentOrder = await razorpay.orders.create({ amount: order.totalPaise, currency: "INR", receipt: order.orderId });
  order.payment.gatewayOrderId = paymentOrder.id;
  await order.save();
  res.json({ keyId: process.env.RAZORPAY_KEY_ID, razorpayOrderId: paymentOrder.id, amount: order.totalPaise, currency: "INR" });
});

const webhook = asyncHandler(async (req, res) => {
  const signature = req.headers["x-razorpay-signature"];
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return res.status(401).json({ error: { code: "PAYMENT_SIGNATURE_INVALID", message: "Invalid payment webhook." } });
  const raw = req.rawBody;
  const expected = crypto.createHmac("sha256", secret).update(raw).digest("hex");
  if (expected !== signature) return res.status(401).json({ error: { code: "PAYMENT_SIGNATURE_INVALID", message: "Invalid payment webhook." } });
  const event = req.body;
  const entity = event.payload?.payment?.entity;
  if (entity?.order_id) {
    const order = await Order.findOne({ "payment.gatewayOrderId": entity.order_id });
    if (order && event.event === "payment.captured") {
      order.payment.status = "paid";
      order.payment.gatewayReference = entity.id;
      await order.save();
    } else if (order && event.event === "payment.failed") {
      order.payment.status = "failed";
      await order.save();
    }
  }
  res.json({ received: true });
});

module.exports = { createIntent, webhook };
