
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");

const {
  placeOrder,
  trackOrder,
  getMyOrders,
} = require("../controllers/orderController");

router.post("/", protect, placeOrder);
router.get("/track", trackOrder);
router.get("/my-orders", protect, getMyOrders);

module.exports = router;
