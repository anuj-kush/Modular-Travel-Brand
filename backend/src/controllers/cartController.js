
const crypto = require("crypto");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const getOrCreateCart = async (req) => {
  let cartToken = req.headers["x-cart-id"];

  if (!cartToken) {
    cartToken = crypto.randomUUID();
  }

  let cart = await Cart.findOne({ cartToken });

  if (!cart) {
    cart = await Cart.create({ cartToken, items: [] });
  }

  return cart;
};

const getCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req);

    await cart.populate("items.product");

    const totalAmount = cart.items.reduce((total, item) => {
      return total + item.product.price * item.quantity;
    }, 0);

    return res.status(200).json({
      success: true,
      cartId: cart.cartToken,
      items: cart.items,
      totalAmount,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, variantSku, quantity = 1 } = req.body;

    if (!productId || !variantSku || !Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Valid productId, variantSku and quantity are required",
      });
    }

    const product = await Product.findOne({
      _id: productId,
      isActive: true,
    });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    const variant = product.variants.find(
      (item) => item.sku === variantSku
    );

    if (!variant) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found",
      });
    }

    const cart = await getOrCreateCart(req);

    const existingItem = cart.items.find(
      (item) =>
        item.product.toString() === productId &&
        item.variantSku === variantSku
    );

    const newQuantity = existingItem
      ? existingItem.quantity + quantity
      : quantity;

    if (newQuantity > variant.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity exceeds available stock",
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      cart.items.push({
        product: productId,
        variantSku,
        quantity,
      });
    }

    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Product added to cart",
      cartId: cart.cartToken,
      items: cart.items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateCart = async (req, res) => {
  try {
    const { quantity } = req.body;
    const { itemId } = req.params;

    if (!Number.isInteger(quantity) || quantity < 1) {
      return res.status(400).json({
        success: false,
        message: "Quantity must be a positive integer",
      });
    }

    const cart = await getOrCreateCart(req);
    const item = cart.items.id(itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    const product = await Product.findById(item.product);

    const variant = product?.variants.find(
      (v) => v.sku === item.variantSku
    );

    if (!variant || quantity > variant.stock) {
      return res.status(400).json({
        success: false,
        message: "Requested quantity is not available",
      });
    }

    item.quantity = quantity;
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Cart updated",
      items: cart.items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const removeCartItem = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req);
    const item = cart.items.id(req.params.itemId);

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Cart item not found",
      });
    }

    item.deleteOne();
    await cart.save();

    return res.status(200).json({
      success: true,
      message: "Item removed from cart",
      items: cart.items,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCart,
  removeCartItem,
};
