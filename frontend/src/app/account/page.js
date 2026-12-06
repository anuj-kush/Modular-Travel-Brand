
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token || !savedUser) {
      router.replace("/login");
      return;
    }

    try {
      setUser(JSON.parse(savedUser));
    } catch (error) {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      router.replace("/login");
      return;
    }

    setLoading(false);
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  }

  if (loading) {
    return <p className="p-10">Loading account...</p>;
  }

  if (!user) {
    return null;
  }

  return (
    <main className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border p-8">
        <h1 className="text-3xl font-bold mb-2">
          My Account
        </h1>

        <p className="text-gray-500 mb-8">
          Welcome to your account!
        </p>

        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-500">Full Name</p>
            <p className="font-semibold">{user.name}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Email Address</p>
            <p className="font-semibold">{user.email}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Account Role</p>
            <p className="font-semibold capitalize">{user.role}</p>
          </div>
        </div>

        <div className="flex gap-4 mt-8 flex-wrap">
          <Link
            href="/"
            className="bg-black text-white px-6 py-3 rounded-lg"
          >
            Continue Shopping
          </Link>

          <button
            onClick={handleLogout}
            className="border border-red-500 text-red-600 px-6 py-3 rounded-lg"
          >
            Logout
          </button>
        </div>
      </div>
    </main>
  );
}
