
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

export default function AdminInventoryPage() {
  const router = useRouter();

  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stockValues, setStockValues] = useState({});
  const [updatingId, setUpdatingId] = useState("");

  async function loadInventory() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const data = await apiRequest("/admin/inventory/alerts", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setAlerts(data.alerts || []);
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

      loadInventory();
    } catch {
      router.replace("/login");
    }
  }, [router]);

  async function updateStock(variantId) {
    const stock = Number(stockValues[variantId]);

    if (
      stockValues[variantId] === undefined ||
      stockValues[variantId] === "" ||
      !Number.isInteger(stock) ||
      stock < 0
    ) {
      alert("Please enter a valid non-negative whole number.");
      return;
    }

    try {
      setUpdatingId(variantId);

      const token = localStorage.getItem("token");

      await apiRequest(`/admin/variants/${variantId}/stock`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ stock }),
      });

      alert("Stock updated successfully.");

      setStockValues((previous) => {
        const updated = { ...previous };
        delete updated[variantId];
        return updated;
      });

      await loadInventory();
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId("");
    }
  }

  const outOfStock = alerts.filter((item) => item.stock === 0).length;
  const lowStock = alerts.filter(
    (item) => item.stock > 0 && item.stock <= 5
  ).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading inventory...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-5 md:p-10">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">
              Inventory Management
            </h1>
            <p className="text-gray-500 mt-2">
              Monitor product stock and update inventory.
            </p>
          </div>

          <Link
            href="/admin"
            className="bg-gray-900 text-white px-5 py-3 rounded-lg"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Inventory Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <p className="text-gray-500">Low Stock Variants</p>
            <h2 className="text-3xl font-bold text-orange-600 mt-2">
              {lowStock}
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Between 1 and 5 units
            </p>
          </div>

          <div className="bg-white p-6 rounded-xl border shadow-sm">
            <p className="text-gray-500">Out of Stock Variants</p>
            <h2 className="text-3xl font-bold text-red-600 mt-2">
              {outOfStock}
            </h2>
            <p className="text-sm text-gray-500 mt-2">
              Zero available units
            </p>
          </div>
        </div>

        {/* Inventory Table */}
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="p-5 border-b flex flex-wrap justify-between items-center gap-3">
            <div>
              <h2 className="text-xl font-semibold">
                Stock Alerts
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Variants with 5 or fewer units.
              </p>
            </div>

            <button
              onClick={loadInventory}
              className="border px-4 py-2 rounded-lg hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>

          {error && (
            <p className="p-5 text-red-600">{error}</p>
          )}

          {!error && alerts.length === 0 && (
            <p className="p-8 text-center text-green-700">
              No low-stock alerts. All active variants have sufficient stock.
            </p>
          )}

          {alerts.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-4">Product</th>
                    <th className="p-4">SKU</th>
                    <th className="p-4">Size</th>
                    <th className="p-4">Color</th>
                    <th className="p-4">Current Stock</th>
                    <th className="p-4">New Stock</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {alerts.map((item) => (
                    <tr key={item.variantId} className="border-t">
                      <td className="p-4 font-semibold">
                        {item.productName}
                      </td>

                      <td className="p-4 text-sm">
                        {item.sku}
                      </td>

                      <td className="p-4">{item.size}</td>

                      <td className="p-4">{item.color}</td>

                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-semibold ${
                            item.stock === 0
                              ? "bg-red-100 text-red-700"
                              : "bg-orange-100 text-orange-700"
                          }`}
                        >
                          {item.stock === 0
                            ? "Out of Stock"
                            : `${item.stock} units`}
                        </span>
                      </td>

                      <td className="p-4">
                        <input
                          type="number"
                          min="0"
                          step="1"
                          value={stockValues[item.variantId] ?? ""}
                          onChange={(e) =>
                            setStockValues((previous) => ({
                              ...previous,
                              [item.variantId]: e.target.value,
                            }))
                          }
                          placeholder="Enter stock"
                          className="w-28 border rounded-lg px-3 py-2"
                        />
                      </td>

                      <td className="p-4">
                        <button
                          onClick={() => updateStock(item.variantId)}
                          disabled={updatingId === item.variantId}
                          className="bg-black text-white px-4 py-2 rounded-lg text-sm disabled:bg-gray-400"
                        >
                          {updatingId === item.variantId
                            ? "Updating..."
                            : "Update"}
                        </button>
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
