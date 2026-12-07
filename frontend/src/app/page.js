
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
    const savedUser = localStorage.getItem("user");

    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {
        localStorage.removeItem("user");
      }
    }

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

        setProducts(
          allProducts
            .filter((product) => product.isActive !== false)
            .slice(0, 4)
        );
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
                <button onClick={handleLogout} className="text-gray-600 hover:text-black">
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
                  Get Started
                </Link>
              </>
            )}
          </div>

        </div>
      </header>

      {/* Customer Onboarding Hero */}
      <section className="bg-gray-100 px-6 py-24 md:py-36">
        <div className="mx-auto max-w-7xl">

          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.3em]">
            Welcome to MODULAR
          </p>

          <h1 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
            Your Journey. Your Style. Your Comfort.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-gray-600">
            Discover versatile travel clothing designed for comfort,
            functionality and effortless style. Find everything you need
            for your next journey in one place.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link
              href={user ? "/products" : "/register"}
              className="rounded-lg bg-black px-8 py-4 text-white transition hover:bg-gray-800"
            >
              {user ? "Start Shopping" : "Create Your Account"}
            </Link>

            <Link
              href="/products"
              className="rounded-lg border border-black px-8 py-4 transition hover:bg-white"
            >
              Explore Collection
            </Link>
          </div>

          <p className="mt-5 text-sm text-gray-500">
            {user
              ? "Welcome back! Explore our latest collection."
              : "New here? Join MODULAR and discover travel-ready fashion."}
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-gray-500">
            Getting Started
          </p>
          <h2 className="mt-3 text-3xl font-bold">
            Your Shopping Journey in 3 Steps
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600">
            Getting started with MODULAR is simple. Follow these steps
            to find your travel essentials.
          </p>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Create Your Account",
              description:
                "Register with MODULAR to get started and enjoy a convenient shopping experience.",
            },
            {
              number: "02",
              title: "Explore Collections",
              description:
                "Browse our travel clothing collections and choose products that match your style.",
            },
            {
              number: "03",
              title: "Place Your Order",
              description:
                "Add your favourite products to your cart and proceed to checkout.",
            },
          ].map((step) => (
            <div key={step.number} className="rounded-xl border p-8">
              <p className="text-4xl font-bold text-gray-300">
                {step.number}
              </p>
              <h3 className="mt-5 text-xl font-semibold">{step.title}</h3>
              <p className="mt-3 leading-relaxed text-gray-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">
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
        </div>
      </section>

      {/* Featured Products */}
      <section className="px-6 py-20">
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
            <p className="text-gray-600">
              No products available right now.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {products.map((product) => (
                <Link
                  key={product._id}
                  href={`/products/${product.slug || product._id}`}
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

      {/* Why Choose Modular */}
      <section className="bg-gray-50 px-6 py-20">
        <div className="mx-auto max-w-7xl">

          <div className="text-center">
            <h2 className="text-3xl font-bold">
              Why Choose MODULAR?
            </h2>
            <p className="mt-4 text-gray-600">
              Clothing designed to make every journey more comfortable.
            </p>
          </div>

          <div className="mt-12 grid gap-8 text-center md:grid-cols-3">
            <div className="rounded-xl bg-white p-8">
              <h3 className="text-xl font-semibold">Comfort First</h3>
              <p className="mt-3 text-gray-600">
                Clothing designed with everyday comfort in mind.
              </p>
            </div>

            <div className="rounded-xl bg-white p-8">
              <h3 className="text-xl font-semibold">Versatile Style</h3>
              <p className="mt-3 text-gray-600">
                Practical styles for different travel occasions.
              </p>
            </div>

            <div className="rounded-xl bg-white p-8">
              <h3 className="text-xl font-semibold">Travel Ready</h3>
              <p className="mt-3 text-gray-600">
                Explore clothing made for life on the move.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Call To Action */}
      <section className="bg-black px-6 py-20 text-center text-white">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-bold md:text-5xl">
            Ready for Your Next Journey?
          </h2>

          <p className="mt-5 text-gray-300">
            Join MODULAR and discover clothing that moves with you.
            Start exploring our collection today.
          </p>

          <Link
            href={user ? "/products" : "/register"}
            className="mt-8 inline-block rounded-lg bg-white px-8 py-4 font-semibold text-black transition hover:bg-gray-200"
          >
            {user ? "Explore Products" : "Join MODULAR Today"}
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 px-6 py-10 text-white">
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

        <div className="mx-auto mt-8 max-w-7xl border-t border-gray-800 pt-5 text-sm text-gray-500">
          © 2026 MODULAR. All rights reserved.
        </div>
      </footer>

    </main>
  );
}
