
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function AdminCouponsPage() {
  const router = useRouter();
    const [today, setToday] = useState("");
  const [coupons, setCoupons] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    code: "",
    type: "percentage",
    value: "",
    expiresOn: "",
  });

  async function loadCoupons(token) {
    try {
      const data = await apiRequest("/admin/coupons", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCoupons(data.coupons || []);
    } catch (err) {
      setError(err.message || "Failed to load coupons.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const token = localStorage.getItem("token");
setToday(new Date().toLocaleDateString("en-CA"));
    if (!token || !user || user.role !== "admin") {
      router.replace("/login");
      return;
    }

    loadCoupons(token);
  }, [router]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleCreate(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const token = localStorage.getItem("token");

    try {
      setSaving(true);

      const data = await apiRequest("/admin/coupons", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          code: form.code.trim().toUpperCase(),
          type: form.type,
          value: Number(form.value),
          expiresOn: form.expiresOn,
        }),
      });

      setMessage(data.message || "Coupon created successfully.");
      setForm({
        code: "",
        type: "percentage",
        value: "",
        expiresOn: "",
      });

      await loadCoupons(token);
    } catch (err) {
      setError(err.message || "Could not create coupon.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleCoupon(coupon) {
    const token = localStorage.getItem("token");
    setError("");
    setMessage("");

    try {
      const data = await apiRequest(
        `/admin/coupons/${encodeURIComponent(coupon.code)}`,
        {
          method: "PATCH",
          headers: { Authorization: `Bearer ${token}` },
          body: JSON.stringify({ active: !coupon.active }),
        }
      );

      setMessage(data.message || "Coupon status updated.");
      await loadCoupons(token);
    } catch (err) {
      setError(err.message || "Could not update coupon.");
    }
  }

  const filteredCoupons = coupons.filter((coupon) =>
    coupon.code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Coupons</h1>
            <p className="mt-2 text-gray-600">
              Create and manage discount coupons.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin")}
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-white hover:bg-gray-700"
          >
            Back to Dashboard
          </button>
        </div>

        {message && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-800">
            {message}
          </p>
        )}

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        <section className="mb-8 rounded-xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            Create New Coupon
          </h2>

          <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium">Coupon Code</label>
              <input
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="e.g. TRAVEL20"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Discount Type</label>
              <select
                name="type"
                value={form.type}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (₹)</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Discount Value
              </label>
              <input
                name="value"
                type="number"
                min="1"
                max={form.type === "percentage" ? "90" : undefined}
                value={form.value}
                onChange={handleChange}
                placeholder="Enter discount value"
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
              {form.type === "percentage" && (
                <p className="mt-1 text-xs text-gray-500">
                  Percentage must be between 1 and 90.
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">Expiry Date</label>
              <input
                name="expiresOn"
                type="date"
                min={today}
                value={form.expiresOn}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-gray-300 px-4 py-3"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-gray-900 px-6 py-3 font-medium text-white hover:bg-gray-700 disabled:opacity-50"
              >
                {saving ? "Creating..." : "Create Coupon"}
              </button>
            </div>
          </form>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Existing Coupons ({coupons.length})
            </h2>

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search coupon code..."
              className="rounded-lg border border-gray-300 px-4 py-2"
            />
          </div>

          {loading ? (
            <p className="py-8 text-center text-gray-500">Loading coupons...</p>
          ) : filteredCoupons.length === 0 ? (
            <p className="py-8 text-center text-gray-500">No coupons found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b bg-gray-50 text-sm text-gray-600">
                    <th className="p-4">Code</th>
                    <th className="p-4">Discount</th>
                    <th className="p-4">Expires On</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCoupons.map((coupon) => (
                    <tr key={coupon._id} className="border-b text-sm">
                      <td className="p-4 font-semibold">{coupon.code}</td>
                      <td className="p-4">
                        {coupon.type === "percentage"
                          ? `${coupon.value}%`
                          : `₹${coupon.value}`}
                      </td>
                      <td className="p-4">
                        {coupon.expiresOn
                          ? new Date(coupon.expiresOn).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="p-4">
                        <span className={coupon.active
                          ? "rounded-full bg-green-100 px-3 py-1 text-green-700"
                          : "rounded-full bg-gray-100 px-3 py-1 text-gray-600"
                        }>
                          {coupon.active ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="p-4">
                        <button
                          onClick={() => toggleCoupon(coupon)}
                          className="rounded-lg border border-gray-300 px-3 py-2 hover:bg-gray-100"
                        >
                          {coupon.active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
