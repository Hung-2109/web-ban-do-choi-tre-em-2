const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { verifyToken, isAdmin } = require("../middleware/authMiddleware");

// Tạo đơn hàng mới (Yêu cầu đăng nhập)
router.post("/", verifyToken, orderController.createOrder);

// Lấy danh sách tất cả đơn hàng (Yêu cầu quyền Admin)
router.get("/", verifyToken, isAdmin, orderController.getAllOrders);

// Cập nhật trạng thái đơn hàng (Yêu cầu quyền Admin)
router.put("/:id/status", verifyToken, isAdmin, orderController.updateOrderStatus);

module.exports = router;
