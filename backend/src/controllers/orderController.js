
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");

const placeOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const cartToken = req.headers["x-cart-id"];

    if (!cartToken) {
      return res.status(400).json({
        success: false,
        message: "Cart ID is required",
      });
    }

    const {
      contactName,
      contactMobile,
      contactEmail,
      deliveryAddress,
      paymentMethod,
    } = req.body;

    if (
      !contactName ||
      !contactMobile ||
      !contactEmail ||
      !deliveryAddress?.addressLine ||
      !deliveryAddress?.city ||
      !deliveryAddress?.pinCode
    ) {
      return res.status(400).json({
        success: false,
        message: "Complete contact and delivery details are required",
      });
    }

    if (!["cod", "razorpay"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method",
      });
    }

    let createdOrder;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ cartToken }).session(session);

      if (!cart || cart.items.length === 0) {
        throw new Error("Your cart is empty");
      }

      const orderItems = [];
      let totalAmount = 0;

      for (const cartItem of cart.items) {
        const product = await Product.findOne({
          _id: cartItem.product,
          isActive: true,
        }).session(session);

        if (!product) {
          throw new Error("A product in your cart is unavailable");
        }

        const variant = product.variants.find(
          (v) => v.sku === cartItem.variantSku
        );

        if (!variant || variant.stock < cartItem.quantity) {
          throw new Error(
            `Insufficient stock for ${product.name}`
          );
        }

        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: product._id,
            variants: {
              $elemMatch: {
                sku: cartItem.variantSku,
                stock: { $gte: cartItem.quantity },
              },
            },
          },
          {
            $inc: {
              "variants.$.stock": -cartItem.quantity,
            },
          },
          {
            new: true,
            session,
          }
        );

        if (!updatedProduct) {
          throw new Error(`Stock changed for ${product.name}. Please retry.`);
        }

        const itemPrice = product.price;

        orderItems.push({
          product: product._id,
          name: product.name,
          size: variant.size,
          color: variant.color,
          quantity: cartItem.quantity,
          price: itemPrice,
        });

        totalAmount += itemPrice * cartItem.quantity;
      }

      const orders = await Order.create(
        [
          {
            user: req.user?._id || null,
            contactName,
            contactMobile,
            contactEmail,
            items: orderItems,
            shippingAddress: {
              addressLine: deliveryAddress.addressLine,
              city: deliveryAddress.city,
              pinCode: deliveryAddress.pinCode,
            },
            totalAmount,
            paymentMethod,
            paymentStatus:
              paymentMethod === "cod" ? "pending" : "pending",
            orderStatus: "placed",
          },
        ],
        { session }
      );

      createdOrder = orders[0];

      await Cart.updateOne(
        { _id: cart._id },
        { $set: { items: [] } },
        { session }
      );
    });

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order: createdOrder,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    await session.endSession();
  }
};

const trackOrder = async (req, res) => {
  try {
    const { id, email } = req.query;

    if (!id || !email || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Valid order ID and email are required",
      });
    }

    const order = await Order.findOne({
      _id: id,
      contactEmail: email.toLowerCase().trim(),
    }).populate("items.product", "name slug images");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    })
      .populate("items.product", "name slug images")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  placeOrder,
  trackOrder,
  getMyOrders,
};
