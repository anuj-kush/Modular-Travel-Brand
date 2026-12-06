
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function AdminCustomersPage() {
  const router = useRouter();

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const token = localStorage.getItem("token");

    if (!token || !user || user.role !== "admin") {
      router.replace("/login");
      return;
    }

    async function fetchCustomers() {
      try {
        const data = await apiRequest("/admin/customers", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setCustomers(data.customers || []);
      } catch (err) {
        setError(err.message || "Failed to load customers.");
      } finally {
        setLoading(false);
      }
    }

    fetchCustomers();
  }, [router]);

  const filteredCustomers = customers.filter((customer) => {
    const query = search.toLowerCase();

    return (
      customer.name?.toLowerCase().includes(query) ||
      customer.email?.toLowerCase().includes(query) ||
      customer.phone?.toLowerCase().includes(query)
    );
  });

  return (
    <main className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Customers
            </h1>
            <p className="mt-2 text-gray-600">
              View and search registered customers.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin")}
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-white hover:bg-gray-700"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total customers loaded</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {customers.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Search results</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {filteredCustomers.length}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, or phone..."
            className="mb-6 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
          />

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              Loading customers...
            </p>
          ) : error ? (
            <p className="py-8 text-center text-red-600">{error}</p>
          ) : filteredCustomers.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No customers found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b bg-gray-50 text-sm text-gray-600">
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Phone</th>
                    <th className="p-4">Registered On</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredCustomers.map((customer) => (
                    <tr
                      key={customer._id}
                      className="border-b text-sm hover:bg-gray-50"
                    >
                      <td className="p-4 font-medium text-gray-900">
                        {customer.name || "—"}
                      </td>
                      <td className="p-4 text-gray-600">
                        {customer.email || "—"}
                      </td>
                      <td className="p-4 text-gray-600">
                        {customer.phone || "—"}
                      </td>
                      <td className="p-4 text-gray-600">
                        {customer.createdAt
                          ? new Date(customer.createdAt).toLocaleDateString()
                          : "—"}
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
