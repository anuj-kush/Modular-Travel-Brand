
"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

function ProductsContent() {
  const searchParams = useSearchParams();
  const audience = searchParams.get("audience");

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Unable to fetch products.");
        }

        const data = await response.json();

        const allProducts = Array.isArray(data)
          ? data
          : data.products || data.data || [];

        setProducts(
          allProducts.filter((product) => product.isActive !== false)
        );
      } catch (err) {
        console.error("Product fetching error:", err);
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  const filteredProducts = audience
    ? products.filter(
        (product) =>
          product.audience?.toLowerCase() === audience.toLowerCase()
      )
    : products;

  const pageTitle = audience
    ? `${audience.charAt(0).toUpperCase() + audience.slice(1)} Collection`
    : "All Products";

  if (loading) {
    return <p className="p-10 text-center">Loading products...</p>;
  }

  if (error) {
    return <p className="p-10 text-center text-red-600">{error}</p>;
  }

  return (
    <main className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-3">{pageTitle}</h1>

      <p className="text-gray-500 mb-8">
        Explore our travel clothing collection.
      </p>

      <div className="flex flex-wrap gap-3 mb-8">
        {[
          { name: "All", href: "/products", value: null },
          { name: "Men", href: "/products?audience=men", value: "men" },
          { name: "Women", href: "/products?audience=women", value: "women" },
          { name: "Junior", href: "/products?audience=junior", value: "junior" },
        ].map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className={`border rounded-lg px-5 py-2 ${
              audience === item.value ? "bg-black text-white" : ""
            }`}
          >
            {item.name}
          </Link>
        ))}
      </div>

      <p className="text-gray-500 mb-6">
        {filteredProducts.length} products found
      </p>

      {filteredProducts.length === 0 ? (
        <p className="text-gray-500 py-10">
          No products found in this collection.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <Link
              href={`/products/${product.slug}`}
              key={product._id}
              className="group"
            >
              <div className="overflow-hidden rounded-xl bg-gray-100">
                <img
                  src={
                    product.images?.[0]?.url ||
                    "https://placehold.co/600x700"
                  }
                  alt={product.images?.[0]?.alt || product.name}
                  className="w-full h-80 object-cover group-hover:scale-105 transition duration-300"
                />
              </div>

              <div className="mt-4">
                <p className="text-xs uppercase tracking-wider text-gray-500">
                  {product.audience}
                </p>

                <h2 className="font-semibold text-lg mt-1">
                  {product.name}
                </h2>

                <p className="text-gray-500 text-sm mt-1">
                  {product.summary || product.description}
                </p>

                <p className="font-semibold mt-3">
                  ₹{product.price}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Loading collection...</p>}>
      <ProductsContent />
    </Suspense>
  );
}
