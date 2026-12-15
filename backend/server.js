// Only wires things together: JSON parsing, CORS, static frontend, route mounting, MongoDB.
// Route logic lives in routes/<name>.js and belongs to the other backend owners.
require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
// repo layout: backend/ (this file) and frontend/ are siblings at the repo root
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");

// ---- Route contract: [mount path, route file] --------------------------------
// !! Replace this table with the agreed contract. !!
const ROUTES = [
  ["/api/products", "./routes/products.write"],
  ["/api/products", "./routes/products.read"],
  ["/api/auth", "./routes/auth"],
  ["/api/cart", "./routes/cart"],
  ["/api/orders", "./routes/orders"]
];

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", db: mongoose.connection.readyState === 1 ? "connected" : "disconnected" });
});

ROUTES.forEach(([mountPath, file]) => {
  try {
    app.use(mountPath, require(file));
    console.log("Mounted  " + mountPath + "  ->  " + file);
  } catch (err) {
    if (err.code === "MODULE_NOT_FOUND" && err.message.includes(file.replace("./", ""))) {
      console.warn("Skipped  " + mountPath + "  (" + file + " does not exist yet)");
    } else {
      throw err; 
    }
  }
});

app.use("/api", (req, res) => res.status(404).json({ message: "API route not found" }));

app.use(express.static(FRONTEND_DIR));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

async function start() {
  if (!MONGO_URI) {
    console.error("MONGO_URI is missing. Copy .env.example to .env and fill it in.");
    process.exit(1);
  }
  try {
    await mongoose.connect(MONGO_URI);
    console.log("MongoDB connected");
    app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
}

start();
