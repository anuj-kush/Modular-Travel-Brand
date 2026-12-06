
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

export default function AdminAuditLogsPage() {
  const router = useRouter();

  const [logs, setLogs] = useState([]);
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

    async function fetchLogs() {
      try {
        const data = await apiRequest("/admin/audit-log", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setLogs(data.logs || []);
      } catch (err) {
        setError(err.message || "Failed to load audit logs.");
      } finally {
        setLoading(false);
      }
    }

    fetchLogs();
  }, [router]);

  const filteredLogs = logs.filter((log) => {
    const query = search.toLowerCase();

    return (
      log.action?.toLowerCase().includes(query) ||
      log.target?.toLowerCase().includes(query) ||
      log.actor?.name?.toLowerCase().includes(query) ||
      log.actor?.email?.toLowerCase().includes(query)
    );
  });

  return (
    <main className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Audit Logs
            </h1>
            <p className="mt-2 text-gray-600">
              Track administrative activities in your store.
            </p>
          </div>

          <button
            onClick={() => router.push("/admin")}
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-white hover:bg-gray-700"
          >
            Back to Dashboard
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Logs Loaded</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {logs.length}
            </p>
          </div>

          <div className="rounded-xl bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Search Results</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {filteredLogs.length}
            </p>
          </div>
        </div>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search action, target, admin name or email..."
            className="mb-6 w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900"
          />

          {loading ? (
            <p className="py-8 text-center text-gray-500">
              Loading audit logs...
            </p>
          ) : error ? (
            <p className="py-8 text-center text-red-600">{error}</p>
          ) : filteredLogs.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              No audit logs found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b bg-gray-50 text-sm text-gray-600">
                    <th className="p-4">Admin</th>
                    <th className="p-4">Action</th>
                    <th className="p-4">Target</th>
                    <th className="p-4">Date & Time</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredLogs.map((log) => (
                    <tr
                      key={log._id}
                      className="border-b text-sm hover:bg-gray-50"
                    >
                      <td className="p-4">
                        <p className="font-medium text-gray-900">
                          {log.actor?.name || "Unknown"}
                        </p>
                        <p className="text-gray-500">
                          {log.actor?.email || "—"}
                        </p>
                      </td>

                      <td className="p-4">
                        <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-700">
                          {log.action || "—"}
                        </span>
                      </td>

                      <td className="p-4 text-gray-700">
                        {log.target || "—"}
                      </td>

                      <td className="p-4 text-gray-600">
                        {log.createdAt
                          ? new Date(log.createdAt).toLocaleString()
                          : "—"}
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
