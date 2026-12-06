
require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./src/models/Product");
const Category = require("./src/models/Category");

const products = [
  {
    name: "Modular Travel Pant",
    slug: "modular-travel-pant",
    audience: "men",
    categoryName: "Pants",
    price: 3490,
    colors: ["Charcoal", "Navy", "Olive"],
    stock: 24,
  },
  {
    name: "Slim Stretch Pant",
    slug: "slim-stretch-pant",
    audience: "women",
    categoryName: "Pants",
    price: 2990,
    colors: ["Black", "Stone"],
    stock: 6,
  },
  {
    name: "Transit Jacket",
    slug: "transit-jacket",
    audience: "men",
    categoryName: "Jackets",
    price: 4990,
    colors: ["Navy", "Black"],
    stock: 12,
  },
  {
    name: "Carry Shell Jacket",
    slug: "carry-shell-jacket",
    audience: "women",
    categoryName: "Jackets",
    price: 5490,
    colors: ["Olive"],
    stock: 0,
  },
  {
    name: "Boys Travel Pant",
    slug: "boys-travel-pant",
    audience: "junior",
    juniorGender: "boys",
    ageRange: "5-10 years",
    categoryName: "Pants",
    price: 1990,
    colors: ["Navy", "Olive"],
    stock: 15,
  },
  {
    name: "Boys Transit Jacket",
    slug: "boys-transit-jacket",
    audience: "junior",
    juniorGender: "boys",
    ageRange: "5-10 years",
    categoryName: "Jackets",
    price: 2990,
    colors: ["Navy", "Black"],
    stock: 9,
  },
  {
    name: "Girls Travel Pant",
    slug: "girls-travel-pant",
    audience: "junior",
    juniorGender: "girls",
    ageRange: "5-10 years",
    categoryName: "Pants",
    price: 1990,
    colors: ["Black", "Stone"],
    stock: 12,
  },
  {
    name: "Girls Transit Jacket",
    slug: "girls-transit-jacket",
    audience: "junior",
    juniorGender: "girls",
    ageRange: "5-10 years",
    categoryName: "Jackets",
    price: 2990,
    colors: ["Olive", "Navy"],
    stock: 8,
  },
];

async function seedProducts() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");

    for (const item of products) {
      const category = await Category.findOneAndUpdate(
        { slug: item.categoryName.toLowerCase() },
        {
          name: item.categoryName,
          slug: item.categoryName.toLowerCase(),
          isActive: true,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      const variants = item.colors.map((color, index) => ({
        sku: `${item.slug.toUpperCase()}-${index + 1}`,
        size: item.audience === "junior" ? item.ageRange : "M",
        color,
        stock: Math.floor(item.stock / item.colors.length),
      }));

      // Preserve the exact total stock across variants.
      if (variants.length) {
        variants[0].stock += item.stock -
          variants.reduce((total, variant) => total + variant.stock, 0);
      }

      await Product.findOneAndUpdate(
        { slug: item.slug },
        {
          name: item.name,
          slug: item.slug,
          summary: `Comfortable ${item.name.toLowerCase()} for travel.`,
          description: `Prototype description for ${item.name}. Final product details are to be confirmed.`,
          audience: item.audience,
          juniorGender: item.juniorGender || null,
          ageRange: item.ageRange || null,
          category: category._id,
          price: item.price,
          images: [{
  url:
    item.categoryName === "Pants"
      ? "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600"
      : "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=600",
  alt: item.name,
}],
          variants,
          features: ["Travel-friendly design", "Comfortable fit"],
          fabric: "To be confirmed",
          isFeatured: true,
          isActive: true,
        },
        { upsert: true, new: true, runValidators: true }
      );

      console.log(`Saved: ${item.name}`);
    }

    console.log("All 8 products seeded successfully.");
  } catch (error) {
    console.error("Seed error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts();
