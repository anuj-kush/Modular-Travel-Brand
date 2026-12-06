
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

export default function AdminDashboard() {
  const router = useRouter();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem("token");
      const userData = localStorage.getItem("user");

      if (!token || !userData) {
        router.replace("/login");
        return;
      }

      try {
        const user = JSON.parse(userData);

        if (user.role !== "admin") {
          router.replace("/account");
          return;
        }

        const data = await apiRequest("/admin/dashboard", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setDashboard(data.dashboard);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading Admin Dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-red-600">{error}</p>
        <button
          onClick={() => router.push("/login")}
          className="bg-black text-white px-5 py-2 rounded-lg"
        >
          Back to Login
        </button>
      </div>
    );
  }

  const stats = [
    {
      title: "Total Orders",
      value: dashboard?.totalOrders ?? 0,
    },
    {
      title: "Total Customers",
      value: dashboard?.totalCustomers ?? 0,
    },
    {
      title: "Total Products",
      value: dashboard?.totalProducts ?? 0,
    },
    {
      title: "Total Revenue",
      value: `₹${(dashboard?.revenue ?? 0).toLocaleString("en-IN")}`,
    },
  ];

  const navigation = [
    { name: "Dashboard", href: "/admin" },
    { name: "Products", href: "/admin/products" },
    { name: "Orders", href: "/admin/orders" },
    { name: "Inventory", href: "/admin/inventory" },
    { name: "Customers", href: "/admin/customers" },
    { name: "Coupons", href: "/admin/coupons" },
    { name: "Audit Logs", href: "/admin/audit-logs" },
  ];

  return (
    <div className="min-h-screen bg-gray-100 md:flex">

      {/* Sidebar */}
      <aside className="bg-gray-950 text-white w-full md:w-64 md:min-h-screen p-6">
        <h1 className="text-2xl font-bold mb-2">
          Modular Admin
        </h1>

        <p className="text-gray-400 text-sm mb-8">
          Travel Clothing Store
        </p>

        <nav className="space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.name}
              href={item.href}
              className={`block px-4 py-3 rounded-lg transition ${
                item.href === "/admin"
                  ? "bg-white text-black font-semibold"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <button
          onClick={handleLogout}
          className="mt-10 w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg"
        >
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 md:p-10">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">
              Dashboard
            </h2>
            <p className="text-gray-500 mt-2">
              Welcome to your store administration panel.
            </p>
          </div>

          <Link
            href="/"
            className="bg-white border px-5 py-3 rounded-lg hover:bg-gray-50"
          >
            Visit Store
          </Link>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
          {stats.map((stat) => (
            <div
              key={stat.title}
              className="bg-white p-6 rounded-xl shadow-sm border"
            >
              <p className="text-gray-500 text-sm">
                {stat.title}
              </p>

              <h3 className="text-3xl font-bold mt-3 text-gray-900">
                {stat.value}
              </h3>
            </div>
          ))}
        </div>

        {/* Best Seller */}
        <section className="bg-white border rounded-xl p-6 mt-8 shadow-sm">
          <h3 className="text-xl font-bold mb-4">
            Best Selling Product
          </h3>

          {dashboard?.bestSeller ? (
            <p className="text-gray-700">
              {dashboard.bestSeller.name || "Product available"}
            </p>
          ) : (
            <p className="text-gray-500">
              No best-selling product available yet.
            </p>
          )}
        </section>

        {/* Quick Links */}
        <section className="mt-8">
          <h3 className="text-xl font-bold mb-5">
            Quick Management
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {navigation.slice(1).map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="bg-white border rounded-xl p-6 hover:shadow-md transition"
              >
                <h4 className="font-semibold text-lg">
                  {item.name}
                </h4>
                <p className="text-gray-500 text-sm mt-2">
                  Manage your store {item.name.toLowerCase()}.
                </p>
              </Link>
            ))}
          </div>
        </section>

      </main>
    </div>
  );
}
