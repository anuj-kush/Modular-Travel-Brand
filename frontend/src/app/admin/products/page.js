
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

export default function AdminProductsPage() {
  const router = useRouter();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProducts() {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/products");
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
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

      loadProducts();
    } catch {
      router.replace("/login");
    }
  }, [router]);

  async function handleDelete(productId, productName) {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate ${productName}?`
    );

    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      await apiRequest(`/admin/products/${productId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Product deactivated successfully.");
      loadProducts();
    } catch (err) {
      alert(err.message);
    }
  }

  function getTotalStock(product) {
    return (product.variants || []).reduce(
      (total, variant) => total + Number(variant.stock || 0),
      0
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading products...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-5 md:p-10">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Products Management</h1>
            <p className="text-gray-500 mt-2">
              View and manage your store products.
            </p>
          </div>

          <div className="flex gap-3">
  <Link
    href="/admin/products/add"
    className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
  >
    + Add Product
  </Link>

  <Link
    href="/admin"
    className="bg-gray-900 text-white px-5 py-3 rounded-lg"
  >
    Back to Dashboard
  </Link>
</div>
        </div>

        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="p-5 border-b flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              All Products ({products.length})
            </h2>

            <button
              onClick={loadProducts}
              className="border px-4 py-2 rounded-lg hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>

          {error && (
            <p className="p-5 text-red-600">{error}</p>
          )}

          {!error && products.length === 0 && (
            <p className="p-8 text-center text-gray-500">
              No products found.
            </p>
          )}

          {products.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Total Stock</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr key={product._id} className="border-t">
                      <td className="p-4">
                        <p className="font-semibold">{product.name}</p>
                        <p className="text-xs text-gray-500">
                          {product.slug}
                        </p>
                      </td>

                      <td className="p-4">
                        {product.category?.name ||
                          product.category ||
                          "Uncategorized"}
                      </td>

                      <td className="p-4">
                        ₹{Number(product.price || 0).toLocaleString("en-IN")}
                      </td>

                      <td className="p-4">
                        {getTotalStock(product)}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs ${
                            product.isActive
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {product.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="p-4">
                        {product.isActive && (
                          <button
                            onClick={() =>
                              handleDelete(product._id, product.name)
                            }
                            className="text-red-600 hover:underline"
                          >
                            Deactivate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
