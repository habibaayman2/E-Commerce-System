// Seeds the `products` collection (M6).
// Run with:  npm run seed
// Safe to run repeatedly: existing products are deleted first, so no duplicates.

require("dotenv").config();

const mongoose = require("mongoose");
const Product = require("./models/Product");
const products = require("./data");

async function seed() {
  const MONGO_URI = process.env.MONGO_URI;
  if (!MONGO_URI) {
    console.error("MONGO_URI is missing. Create backend/.env and set MONGO_URI.");
    process.exitCode = 1;
    return;
  }

  // Validate the seed payload before connecting to or deleting anything in MongoDB.
  // This prevents an incomplete/accidentally edited data.js from wiping the collection.
  if (!Array.isArray(products) || products.length < 10) {
    console.error("Seed data must contain at least 10 products.");
    process.exitCode = 1;
    return;
  }
  const requiredFields = ["name", "description", "price", "category"];
  const invalidIndex = products.findIndex((product) =>
    !product || requiredFields.some((field) =>
      product[field] === undefined || product[field] === null ||
      (typeof product[field] === "string" && !product[field].trim())
    ) || typeof product.price !== "number" || product.price < 0
  );
  if (invalidIndex !== -1) {
    console.error(`Seed product at index ${invalidIndex} has missing or invalid required fields.`);
    process.exitCode = 1;
    return;
  }

  const names = products.map((product) => product.name.trim().toLowerCase());
  if (new Set(names).size !== names.length) {
    console.error("Seed data contains duplicate product names. Fix data.js before seeding.");
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");

    const removed = await Product.deleteMany({});
    console.log("Removed " + removed.deletedCount + " existing product(s)");

    const inserted = await Product.insertMany(products);
    console.log("Inserted " + inserted.length + " products");
  } catch (err) {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close().catch(() => {});
  }
}

seed();
