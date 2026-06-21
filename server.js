require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
const bcrypt = require("bcryptjs");

const User = require("./models/User");
const Product = require("./models/Product");

const authRoutes = require("./routes/authRoutes");
const productRoutes = require("./routes/productRoutes");
const statisticsRoutes = require("./routes/statisticsRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Phục vụ file tĩnh từ thư mục public
app.use(express.static(path.join(__dirname, "public")));
// Phục vụ các hình ảnh từ thư mục images và image ở thư mục gốc để người dùng tự bỏ ảnh vào
app.use("/images", express.static(path.join(__dirname, "images")));
app.use("/image", express.static(path.join(__dirname, "image")));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/statistics", statisticsRoutes);
app.use("/api/orders", orderRoutes);

// View Routes - Trả về các file giao diện HTML
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});
app.get("/login", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "login.html"));
});
app.get("/register", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "register.html"));
});
app.get("/admin", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "admin.html"));
});
app.get("/categories", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "categories.html"));
});
app.get("/promotions", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "promotions.html"));
});

// Kết nối MongoDB và Khởi động Server
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/KidToyStore";

mongoose
  .connect(MONGODB_URI)
  .then(() => {
    console.log("✅ Kết nối MongoDB thành công!");
    app.listen(PORT, () => {
      console.log(`🚀 Server đang chạy tại http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ Lỗi kết nối MongoDB:", err);
  });
