
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { apiRequest } from "@/lib/api";

const ORDER_STATUSES = [
  "placed",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export default function AdminOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  async function loadOrders() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const data = await apiRequest("/admin/orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(data.orders || []);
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

      loadOrders();
    } catch {
      router.replace("/login");
    }
  }, [router]);

  async function updateOrderStatus(orderId, orderStatus) {
    try {
      setUpdatingId(orderId);

      const token = localStorage.getItem("token");

      await apiRequest(`/admin/orders/${orderId}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderStatus }),
      });

      await loadOrders();
      alert("Order status updated successfully.");
    } catch (err) {
      alert(err.message);
    } finally {
      setUpdatingId("");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading orders...
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-5 md:p-10">
      <div className="max-w-7xl mx-auto">

        <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold">Orders Management</h1>
            <p className="text-gray-500 mt-2">
              View customer orders and manage their status.
            </p>
          </div>

          <Link
            href="/admin"
            className="bg-gray-900 text-white px-5 py-3 rounded-lg"
          >
            Back to Dashboard
          </Link>
        </div>

        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="p-5 border-b flex justify-between items-center">
            <h2 className="text-xl font-semibold">
              All Orders ({orders.length})
            </h2>

            <button
              onClick={loadOrders}
              className="border px-4 py-2 rounded-lg hover:bg-gray-50"
            >
              Refresh
            </button>
          </div>

          {orders.length === 0 ? (
            <p className="p-8 text-center text-gray-500">
              No orders found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-600 text-sm">
                  <tr>
                    <th className="p-4">Order ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Items</th>
                    <th className="p-4">Total</th>
                    <th className="p-4">Payment</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Update Status</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id} className="border-t">
                      <td className="p-4 text-sm">
                        #{order._id.slice(-8)}
                      </td>

                      <td className="p-4">
                        <p className="font-semibold">
                          {order.contactName}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.contactEmail}
                        </p>
                        <p className="text-xs text-gray-500">
                          {order.contactMobile}
                        </p>
                      </td>

                      <td className="p-4 text-sm">
                        {order.items?.reduce(
                          (sum, item) => sum + item.quantity,
                          0
                        ) || 0}
                      </td>

                      <td className="p-4 font-semibold">
                        ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                      </td>

                      <td className="p-4 text-sm">
                        <p className="uppercase">{order.paymentMethod}</p>
                        <p className="text-gray-500">
                          {order.paymentStatus}
                        </p>
                      </td>

                      <td className="p-4">
                        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs">
                          {order.orderStatus}
                        </span>
                      </td>

                      <td className="p-4">
                        <select
                          value={order.orderStatus}
                          disabled={updatingId === order._id}
                          onChange={(e) =>
                            updateOrderStatus(order._id, e.target.value)
                          }
                          className="border rounded-lg p-2 text-sm"
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </option>
                          ))}
                        </select>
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
