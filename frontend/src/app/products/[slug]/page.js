
"use client";

import { useEffect, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function ProductDetails() {
  const [slug, setSlug] = useState("");
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [adding, setAdding] = useState(false);
  const [cartMessage, setCartMessage] = useState("");

  // Get product slug from browser URL
  useEffect(() => {
    const currentSlug = window.location.pathname.split("/").pop();
    setSlug(currentSlug);
  }, []);

  // Fetch product details
  useEffect(() => {
    if (!slug) return;

    async function fetchProduct() {
      try {
        setLoading(true);

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        const products = Array.isArray(data)
          ? data
          : data.products || data.data || [];

        const found = products.find((item) => item.slug === slug);

        setProduct(found || null);

        if (found?.variants?.length) {
          setSelectedColor(found.variants[0].color || "");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }

    fetchProduct();
  }, [slug]);

  // Add selected product to cart
  async function handleAddToCart() {
    if (!selectedVariant) {
      setCartMessage("Please select a colour and size.");
      return;
    }

    try {
      setAdding(true);
      setCartMessage("");

      let cartId = localStorage.getItem("cartId");

      // Create or retrieve cart if cart ID doesn't exist
      if (!cartId) {
        const cartResponse = await fetch(`${API_URL}/cart`);
        const cartData = await cartResponse.json();

        if (!cartResponse.ok || !cartData.cartId) {
          throw new Error("Could not create or retrieve cart.");
        }

        cartId = cartData.cartId;
        localStorage.setItem("cartId", cartId);
      }

      // Add product to cart
      const response = await fetch(`${API_URL}/cart/items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-cart-id": cartId,
        },
        body: JSON.stringify({
          productId: product._id,
          variantSku: selectedVariant.sku,
          quantity: 1,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add product.");
      }

      setCartMessage("Product added to cart successfully!");
    } catch (error) {
      setCartMessage(error.message);
    } finally {
      setAdding(false);
    }
  }

  if (loading) {
    return <p className="p-10">Loading product...</p>;
  }

  if (!product) {
    return <p className="p-10">Product not found.</p>;
  }

  const colors = [
    ...new Set(product.variants.map((variant) => variant.color)),
  ].filter(Boolean);

  const selectedVariant = product.variants.find(
    (variant) =>
      variant.color === selectedColor &&
      variant.size === selectedSize
  );

  return (
    <main className="max-w-6xl mx-auto px-6 py-12">
      <div className="grid md:grid-cols-2 gap-12">
        {/* Product Image */}
        <div>
          <img
            src={product.images?.[0]?.url || "https://placehold.co/600x700"}
            alt={product.images?.[0]?.alt || product.name}
            className="w-full rounded-xl object-cover"
          />
        </div>

        {/* Product Information */}
        <div>
          <h1 className="text-3xl font-bold mb-4">
            {product.name}
          </h1>

          <p className="text-2xl font-semibold mb-4">
            ₹{product.price}
          </p>

          <p className="text-gray-600 mb-6">
            {product.summary || product.description}
          </p>

          {/* Features */}
          {product.features?.length > 0 && (
            <div className="mb-6">
              <h2 className="font-semibold mb-2">Features</h2>

              <ul className="list-disc pl-5 text-gray-600">
                {product.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Colour Selection */}
          <div className="mb-6">
            <h2 className="font-semibold mb-3">
              Select Colour: {selectedColor}
            </h2>

            <div className="flex gap-3 flex-wrap">
              {colors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => {
                    setSelectedColor(color);
                    setSelectedSize("");
                    setCartMessage("");
                  }}
                  className={`border rounded-lg px-4 py-2 ${
                    selectedColor === color
                      ? "border-black bg-black text-white"
                      : "border-gray-300"
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Size Selection */}
          <div className="mb-6">
            <h2 className="font-semibold mb-3">Select Size</h2>

            <div className="flex gap-3 flex-wrap">
              {product.variants
                .filter((variant) => variant.color === selectedColor)
                .map((variant) => (
                  <button
                    key={variant.sku}
                    type="button"
                    disabled={variant.stock <= 0}
                    onClick={() => {
                      setSelectedSize(variant.size);
                      setCartMessage("");
                    }}
                    className={`border rounded-lg px-4 py-2 ${
                      selectedSize === variant.size
                        ? "bg-black text-white"
                        : ""
                    } ${
                      variant.stock <= 0
                        ? "opacity-40 cursor-not-allowed line-through"
                        : ""
                    }`}
                  >
                    {variant.size}
                  </button>
                ))}
            </div>
          </div>

          {/* Stock Information */}
          {selectedVariant && (
            <p className="text-sm text-green-700 mb-4">
              {selectedVariant.stock} items available
            </p>
          )}

          {/* Add to Cart */}
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={
              !selectedVariant ||
              selectedVariant.stock <= 0 ||
              adding
            }
            className="w-full bg-black text-white py-3 rounded-lg disabled:bg-gray-400"
          >
            {adding ? "Adding..." : "Add to Cart"}
          </button>

          {cartMessage && (
            <p className="text-sm mt-3" role="status">
              {cartMessage}
            </p>
          )}

          <p className="text-sm text-gray-500 mt-3">
            Select a colour and size to continue.
          </p>
        </div>
      </div>
    </main>
  );
}
