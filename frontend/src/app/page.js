
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check whether user is logged in
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("user");
      }
    }

    // Fetch featured products
    async function fetchProducts() {
      try {
        const response = await fetch(`${API_URL}/products`);

        if (!response.ok) {
          throw new Error("Unable to fetch products");
        }

        const data = await response.json();

        const allProducts = Array.isArray(data)
          ? data
          : data.products || data.data || [];

        setProducts(allProducts.filter((p) => p.isActive !== false).slice(0, 4));
      } catch (error) {
        console.error("Product loading error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }

  return (
    <main className="min-h-screen bg-white text-gray-900">

      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">

          <Link href="/" className="text-2xl font-bold tracking-widest">
            MODULAR
          </Link>

          <nav className="hidden items-center gap-6 text-sm md:flex">
            <Link href="/products" className="hover:text-gray-500">
              Collection
            </Link>
            <Link href="/products?audience=men" className="hover:text-gray-500">
              Men
            </Link>
            <Link href="/products?audience=women" className="hover:text-gray-500">
              Women
            </Link>
            <Link href="/products?audience=junior" className="hover:text-gray-500">
              Junior
            </Link>
            <Link href="/cart" className="hover:text-gray-500">
              Cart
            </Link>
          </nav>

          <div className="flex items-center gap-4 text-sm">
            {user ? (
              <>
                <Link href="/account" className="font-medium hover:text-gray-500">
                  My Account
                </Link>
                <button
                  onClick={handleLogout}
                  className="text-gray-600 hover:text-black"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="hover:text-gray-500">
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-black px-4 py-2 text-white hover:bg-gray-800"
                >
                  Register
                </Link>
              </>
            )}
          </div>

        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gray-100 px-6 py-24 md:py-36">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em]">
            Travel Clothing
          </p>

          <h1 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
            Travel smarter. Pack lighter.
          </h1>

          <p className="mt-6 max-w-xl text-lg text-gray-600">
            Discover versatile clothing designed to make every journey
            comfortable, simple and practical.
          </p>

          <Link
            href="/products"
            className="mt-8 inline-block rounded-lg bg-black px-8 py-4 text-white hover:bg-gray-800"
          >
            Explore Collection
          </Link>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <h2 className="mb-3 text-3xl font-bold">Explore Collections</h2>
        <p className="mb-8 text-gray-600">
          Find travel-ready clothing for everyone.
        </p>

        <div className="grid gap-6 md:grid-cols-3">

          {[
            { name: "Men", audience: "men" },
            { name: "Women", audience: "women" },
            { name: "Junior", audience: "junior" },
          ].map((category) => (
            <Link
              key={category.audience}
              href={`/products?audience=${category.audience}`}
              className="flex min-h-64 items-end rounded-xl bg-gray-200 p-8 transition hover:bg-gray-300"
            >
              <div>
                <h3 className="text-3xl font-bold">{category.name}</h3>
                <p className="mt-2 text-sm">Explore Collection →</p>
              </div>
            </Link>
          ))}

        </div>
      </section>

      {/* Featured Products */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">

          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <Link href="/products" className="text-sm underline">
              View All
            </Link>
          </div>

          {loading ? (
            <p>Loading products...</p>
          ) : products.length === 0 ? (
            <p className="text-gray-600">No products available right now.</p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <Link
                  key={product._id}
                  href={`/products/${product.slug}`}
                  className="overflow-hidden rounded-xl border bg-white transition hover:shadow-lg"
                >
                  <div className="flex h-72 items-center justify-center bg-gray-100">
                    <img
                      src={
                        product.images?.[0]?.url ||
                        "https://placehold.co/600x700"
                      }
                      alt={product.images?.[0]?.alt || product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="p-4">
                    <p className="text-xs uppercase text-gray-500">
                      {product.audience} / {product.category?.name}
                    </p>

                    <h3 className="mt-2 font-semibold">{product.name}</h3>

                    <p className="mt-2 text-sm text-gray-600">
                      {product.summary || product.description}
                    </p>

                    <p className="mt-3 font-bold">
                      ₹{product.price?.toLocaleString("en-IN")}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <h2 className="mb-10 text-center text-3xl font-bold">
          Designed for Your Journey
        </h2>

        <div className="grid gap-8 text-center md:grid-cols-3">
          <div>
            <h3 className="text-xl font-semibold">Comfort First</h3>
            <p className="mt-3 text-gray-600">
              Clothing designed with everyday comfort in mind.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold">Versatile Style</h3>
            <p className="mt-3 text-gray-600">
              Practical styles for different travel occasions.
            </p>
          </div>

          <div>
            <h3 className="text-xl font-semibold">Travel Ready</h3>
            <p className="mt-3 text-gray-600">
              Explore clothing made for life on the move.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black px-6 py-10 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 md:flex-row">
          <div>
            <h2 className="text-2xl font-bold tracking-widest">MODULAR</h2>
            <p className="mt-2 text-sm text-gray-400">
              Travel smarter. Pack lighter.
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-sm text-gray-300">
            <Link href="/products">Collection</Link>
            <Link href="/login">Sign In</Link>
            <Link href="/register">Register</Link>
            <Link href="/cart">Cart</Link>
          </div>
        </div>
      </footer>

    </main>
  );
}
