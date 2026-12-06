
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";

const emptyVariant = {
  sku: "",
  size: "",
  color: "",
  stock: "0",
};

export default function AddProductPage() {
  const router = useRouter();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    summary: "",
    description: "",
    category: "",
    audience: "men",
    juniorGender: "",
    ageRange: "",
    price: "",
    compareAtPrice: "",
    fabric: "",
    isFeatured: false,
    images: [{ url: "", alt: "" }],
    variants: [{ ...emptyVariant }],
    features: [""],
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    const token = localStorage.getItem("token");

    if (!token || !user || user.role !== "admin") {
      router.replace("/login");
      return;
    }

    async function fetchCategories() {
      try {
        const data = await apiRequest("/categories");
        setCategories(data.categories || []);
      } catch (err) {
        setError(err.message || "Could not load categories.");
      }
    }

    fetchCategories();
  }, [router]);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function updateItem(field, index, key, value) {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      ),
    }));
  }

  function addItem(field, item) {
    setForm((prev) => ({
      ...prev,
      [field]: [...prev[field], item],
    }));
  }

  function removeItem(field, index) {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index),
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    const token = localStorage.getItem("token");

    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: form.compareAtPrice
        ? Number(form.compareAtPrice)
        : undefined,
      juniorGender: form.audience === "junior" ? form.juniorGender : null,
      ageRange: form.audience === "junior" ? form.ageRange : null,
      images: form.images.filter((image) => image.url.trim()),
      variants: form.variants.map((variant) => ({
        ...variant,
        stock: Number(variant.stock),
      })),
      features: form.features.filter((feature) => feature.trim()),
    };

    try {
      setLoading(true);

      const data = await apiRequest("/admin/products", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      setMessage(data.message || "Product created successfully.");

      setTimeout(() => {
        router.push("/admin/products");
      }, 1200);
    } catch (err) {
      setError(err.message || "Could not create product.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-gray-900";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  return (
    <main className="min-h-screen bg-gray-100 p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Add New Product
            </h1>
            <p className="mt-2 text-gray-600">
              Create a product for your travel clothing store.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/admin/products")}
            className="rounded-lg bg-gray-900 px-5 py-3 text-white"
          >
            Back
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p className="mb-4 rounded-lg bg-green-100 p-3 text-green-700">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-semibold">Basic Information</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className={labelClass}>Product Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Short Summary</label>
                <input
                  name="summary"
                  value={form.summary}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label className={labelClass}>Description *</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  className={inputClass}
                  rows={4}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Category *</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  className={inputClass}
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category._id} value={category._id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>Audience *</label>
                <select
                  name="audience"
                  value={form.audience}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option value="men">Men</option>
                  <option value="women">Women</option>
                  <option value="junior">Junior</option>
                </select>
              </div>

              {form.audience === "junior" && (
                <>
                  <div>
                    <label className={labelClass}>Junior Gender</label>
                    <select
                      name="juniorGender"
                      value={form.juniorGender}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    >
                      <option value="">Select gender</option>
                      <option value="boys">Boys</option>
                      <option value="girls">Girls</option>
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Age Range</label>
                    <select
                      name="ageRange"
                      value={form.ageRange}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    >
                      <option value="">Select age range</option>
                      <option value="6-12 months">6–12 months</option>
                      <option value="1-2 years">1–2 years</option>
                      <option value="3-5 years">3–5 years</option>
                      <option value="5-10 years">5–10 years</option>
                      <option value="11-16 years">11–16 years</option>
                    </select>
                  </div>
                </>
              )}
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <h2 className="mb-5 text-xl font-semibold">Pricing</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className={labelClass}>Selling Price (₹) *</label>
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.price}
                  onChange={handleChange}
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Compare At Price (₹)</label>
                <input
                  name="compareAtPrice"
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.compareAtPrice}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Fabric</label>
                <input
                  name="fabric"
                  value={form.fabric}
                  onChange={handleChange}
                  className={inputClass}
                />
              </div>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={form.isFeatured}
                  onChange={handleChange}
                  className="h-4 w-4"
                />
                Featured Product
              </label>
            </div>
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Product Images</h2>
              <button
                type="button"
                onClick={() =>
                  addItem("images", { url: "", alt: "" })
                }
                className="text-sm font-medium text-blue-700"
              >
                + Add Image
              </button>
            </div>

            {form.images.map((image, index) => (
              <div key={index} className="mb-4 grid gap-3 md:grid-cols-2">
                <input
                  placeholder="Image URL"
                  value={image.url}
                  onChange={(e) =>
                    updateItem("images", index, "url", e.target.value)
                  }
                  className={inputClass}
                />
                <div className="flex gap-2">
                  <input
                    placeholder="Image alt text"
                    value={image.alt}
                    onChange={(e) =>
                      updateItem("images", index, "alt", e.target.value)
                    }
                    className={inputClass}
                  />
                  {form.images.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem("images", index)}
                      className="rounded-lg bg-red-100 px-3 text-red-700"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            ))}
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Product Variants *</h2>
              <button
                type="button"
                onClick={() =>
                  addItem("variants", { ...emptyVariant })
                }
                className="text-sm font-medium text-blue-700"
              >
                + Add Variant
              </button>
            </div>

            {form.variants.map((variant, index) => (
              <div
                key={index}
                className="mb-5 grid gap-3 rounded-lg border border-gray-200 p-4 md:grid-cols-4"
              >
                <input
                  placeholder="SKU"
                  value={variant.sku}
                  onChange={(e) =>
                    updateItem("variants", index, "sku", e.target.value)
                  }
                  className={inputClass}
                  required
                />

                <input
                  placeholder="Size"
                  value={variant.size}
                  onChange={(e) =>
                    updateItem("variants", index, "size", e.target.value)
                  }
                  className={inputClass}
                  required
                />

                <input
                  placeholder="Color"
                  value={variant.color}
                  onChange={(e) =>
                    updateItem("variants", index, "color", e.target.value)
                  }
                  className={inputClass}
                  required
                />

                <div className="flex gap-2">
                  <input
                    type="number"
                    min="0"
                    placeholder="Stock"
                    value={variant.stock}
                    onChange={(e) =>
                      updateItem("variants", index, "stock", e.target.value)
                    }
                    className={inputClass}
                    required
                  />

                  {form.variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeItem("variants", index)}
                      className="rounded-lg bg-red-100 px-3 text-red-700"
                    >
                      X
                    </button>
                  )}
                </div>
              </div>
            ))}
          </section>

          <section className="rounded-xl bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Features</h2>
              <button
                type="button"
                onClick={() => addItem("features", "")}
                className="text-sm font-medium text-blue-700"
              >
                + Add Feature
              </button>
            </div>

            {form.features.map((feature, index) => (
              <div key={index} className="mb-3 flex gap-2">
                <input
                  value={feature}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      features: prev.features.map((item, i) =>
                        i === index ? e.target.value : item
                      ),
                    }))
                  }
                  placeholder="Enter product feature"
                  className={inputClass}
                />

                {form.features.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeItem("features", index)}
                    className="rounded-lg bg-red-100 px-3 text-red-700"
                  >
                    X
                  </button>
                )}
              </div>
            ))}
          </section>

          <button
            type="submit"
            disabled={loading || categories.length === 0}
            className="w-full rounded-lg bg-gray-900 px-6 py-4 font-semibold text-white hover:bg-gray-700 disabled:opacity-50"
          >
            {loading ? "Creating Product..." : "Create Product"}
          </button>
        </form>
      </div>
    </main>
  );
}
