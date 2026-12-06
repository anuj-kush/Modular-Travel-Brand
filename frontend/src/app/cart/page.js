
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [cartId, setCartId] = useState("");
  const [totalAmount, setTotalAmount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const [updatingItem, setUpdatingItem] = useState("");

  const [form, setForm] = useState({
    contactName: "",
    contactMobile: "",
    contactEmail: "",
    addressLine: "",
    city: "",
    pinCode: "",
    paymentMethod: "cod",
  });

  useEffect(() => {
    loadCart();

    const user = localStorage.getItem("user");

    if (user) {
      try {
        const parsedUser = JSON.parse(user);
        setForm((previous) => ({
          ...previous,
          contactName: parsedUser.name || "",
          contactEmail: parsedUser.email || "",
          contactMobile: parsedUser.phone || "",
        }));
      } catch {
        console.error("Unable to read saved user details.");
      }
    }
  }, []);

  async function loadCart() {
    try {
      setLoading(true);
      setMessage("");

      let savedCartId = localStorage.getItem("cartId");

      const response = await fetch(`${API_URL}/cart`, {
        headers: savedCartId
          ? { "x-cart-id": savedCartId }
          : {},
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load cart.");
      }

      savedCartId = data.cartId;
      localStorage.setItem("cartId", savedCartId);

      setCartId(savedCartId);
      setCartItems(data.items || []);
      setTotalAmount(data.totalAmount || 0);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function updateQuantity(itemId, quantity) {
    try {
      setUpdatingItem(itemId);
      setMessage("");

      const response = await fetch(
        `${API_URL}/cart/items/${itemId}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            "x-cart-id": cartId,
          },
          body: JSON.stringify({ quantity }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update quantity.");
      }

      await loadCart();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUpdatingItem("");
    }
  }

  async function removeItem(itemId) {
    try {
      setUpdatingItem(itemId);
      setMessage("");

      const response = await fetch(
        `${API_URL}/cart/items/${itemId}`,
        {
          method: "DELETE",
          headers: {
            "x-cart-id": cartId,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove item.");
      }

      await loadCart();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setUpdatingItem("");
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function placeOrder(event) {
    event.preventDefault();

    try {
      setPlacingOrder(true);
      setMessage("");
      setOrderId("");

      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-cart-id": cartId,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          contactName: form.contactName,
          contactMobile: form.contactMobile,
          contactEmail: form.contactEmail,
          deliveryAddress: {
            addressLine: form.addressLine,
            city: form.city,
            pinCode: form.pinCode,
          },
          paymentMethod: form.paymentMethod,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to place order.");
      }

      setOrderId(data.order?._id || "");
      setMessage(data.message || "Order placed successfully!");

      await loadCart();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setPlacingOrder(false);
    }
  }

  if (loading) {
    return <p className="p-10 text-center">Loading your cart...</p>;
  }

  return (
    <main className="min-h-screen bg-white px-6 py-12 text-gray-900">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex items-center justify-between">
          <h1 className="text-3xl font-bold">Shopping Cart</h1>

          <Link href="/products" className="text-sm underline">
            Continue Shopping
          </Link>
        </div>

        {message && (
          <div className={`mb-5 rounded-lg p-4 ${
            orderId
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}>
            <p>{message}</p>
            {orderId && (
              <p className="mt-2 font-semibold">
                Order ID: {orderId}
              </p>
            )}
          </div>
        )}

        {cartItems.length === 0 ? (
          <div className="rounded-xl bg-gray-50 py-20 text-center">
            <h2 className="text-xl font-semibold">
              Your cart is empty
            </h2>

            <p className="mt-3 text-gray-600">
              You haven't added any products yet.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-block rounded-lg bg-black px-6 py-3 text-white"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-3">

            <div className="space-y-5 lg:col-span-2">
              {cartItems.map((item) => {
                const product = item.product;

                if (!product) return null;

                const variant = product.variants?.find(
                  (v) => v.sku === item.variantSku
                );

                const image = product.images?.[0]?.url;

                return (
                  <div
                    key={item._id}
                    className="flex flex-col gap-5 rounded-xl border p-4 sm:flex-row"
                  >
                    <div className="h-40 w-full shrink-0 bg-gray-100 sm:w-36">
                      <img
                        src={image || "https://placehold.co/300x350"}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div>
                        <h2 className="text-lg font-semibold">
                          {product.name}
                        </h2>

                        <p className="mt-2 text-sm text-gray-600">
                          Colour: {variant?.color || "N/A"}
                        </p>

                        <p className="text-sm text-gray-600">
                          Size: {variant?.size || "N/A"}
                        </p>

                        <p className="mt-2 font-semibold">
                          ₹{product.price?.toLocaleString("en-IN")}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <button
                            disabled={
                              item.quantity <= 1 ||
                              updatingItem === item._id
                            }
                            onClick={() =>
                              updateQuantity(item._id, item.quantity - 1)
                            }
                            className="rounded border px-3 py-1 disabled:opacity-40"
                          >
                            -
                          </button>

                          <span>{item.quantity}</span>

                          <button
                            disabled={updatingItem === item._id}
                            onClick={() =>
                              updateQuantity(item._id, item.quantity + 1)
                            }
                            className="rounded border px-3 py-1 disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>

                        <button
                          disabled={updatingItem === item._id}
                          onClick={() => removeItem(item._id)}
                          className="text-sm text-red-600 underline disabled:opacity-40"
                        >
                          Remove
                        </button>
                      </div>
                    </div>

                    <div className="font-semibold sm:text-right">
                      ₹{(product.price * item.quantity).toLocaleString("en-IN")}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="h-fit rounded-xl border p-6">
              <h2 className="text-xl font-bold">Order Summary</h2>

              <div className="mt-6 flex justify-between">
                <span className="text-gray-600">Subtotal</span>
                <span className="font-semibold">
                  ₹{totalAmount.toLocaleString("en-IN")}
                </span>
              </div>

              <div className="mt-4 flex justify-between">
                <span className="text-gray-600">Shipping</span>
                <span className="text-sm">Calculated at checkout</span>
              </div>

              <hr className="my-5" />

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>₹{totalAmount.toLocaleString("en-IN")}</span>
              </div>

              <form onSubmit={placeOrder} className="mt-7 space-y-4">
                <h3 className="text-lg font-bold">Delivery Details</h3>

                <input
                  required
                  name="contactName"
                  value={form.contactName}
                  onChange={handleChange}
                  placeholder="Full Name"
                  className="w-full rounded-lg border p-3"
                />

                <input
                  required
                  type="tel"
                  name="contactMobile"
                  value={form.contactMobile}
                  onChange={handleChange}
                  placeholder="Mobile Number"
                  className="w-full rounded-lg border p-3"
                />

                <input
                  required
                  type="email"
                  name="contactEmail"
                  value={form.contactEmail}
                  onChange={handleChange}
                  placeholder="Email Address"
                  className="w-full rounded-lg border p-3"
                />

                <textarea
                  required
                  name="addressLine"
                  value={form.addressLine}
                  onChange={handleChange}
                  placeholder="House number, street and area"
                  className="w-full rounded-lg border p-3"
                  rows={3}
                />

                <input
                  required
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City"
                  className="w-full rounded-lg border p-3"
                />

                <input
                  required
                  name="pinCode"
                  value={form.pinCode}
                  onChange={handleChange}
                  placeholder="PIN Code"
                  className="w-full rounded-lg border p-3"
                />

                <div>
                  <label className="mb-2 block text-sm font-medium">
                    Payment Method
                  </label>

                  <select
                    name="paymentMethod"
                    value={form.paymentMethod}
                    onChange={handleChange}
                    className="w-full rounded-lg border p-3"
                  >
                    <option value="cod">Cash on Delivery</option>
                    <option value="razorpay">Razorpay</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={placingOrder || cartItems.length === 0}
                  className="w-full rounded-lg bg-black py-3 font-semibold text-white disabled:opacity-50"
                >
                  {placingOrder ? "Placing Order..." : "Place Order"}
                </button>
              </form>

              <p className="mt-3 text-center text-xs text-gray-500">
                Your order will be saved in our database after successful placement.
              </p>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
