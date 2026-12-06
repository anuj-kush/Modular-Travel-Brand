
const express = require("express");
const router = express.Router();

const {
  getCart,
  addToCart,
  updateCart,
  removeCartItem,
} = require("../controllers/cartController");

router.get("/", getCart);
router.post("/items", addToCart);
router.patch("/items/:itemId", updateCart);
router.delete("/items/:itemId", removeCartItem);

module.exports = router;
