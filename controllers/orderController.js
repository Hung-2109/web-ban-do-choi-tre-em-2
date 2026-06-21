const Order = require("../models/Order");
const Product = require("../models/Product");

// Tạo đơn hàng mới
exports.createOrder = async (req, res) => {
  try {
    const { items, shippingInfo } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ message: "Giỏ hàng trống!" });
    }

    if (!shippingInfo || !shippingInfo.fullName || !shippingInfo.phone || !shippingInfo.address) {
      return res.status(400).json({ message: "Vui lòng nhập đầy đủ thông tin nhận hàng!" });
    }

    // Lấy thông tin chi tiết sản phẩm và tính toán tổng tiền trên server để đảm bảo an toàn
    const orderItems = [];
    let totalAmount = 0;

    for (const item of items) {
      const dbProduct = await Product.findById(item.product);
      if (!dbProduct) {
        return res.status(404).json({ message: `Không tìm thấy sản phẩm với ID: ${item.product}` });
      }

      const quantity = Number(item.quantity);
      if (isNaN(quantity) || quantity <= 0) {
        return res.status(400).json({ message: "Số lượng sản phẩm không hợp lệ!" });
      }

      const itemTotal = dbProduct.price * quantity;
      totalAmount += itemTotal;

      orderItems.push({
        product: dbProduct._id,
        name: dbProduct.name,
        price: dbProduct.price,
        quantity: quantity
      });
    }

    const newOrder = new Order({
      user: req.user.id,
      items: orderItems,
      totalAmount: totalAmount,
      shippingInfo: {
        fullName: shippingInfo.fullName.trim(),
        phone: shippingInfo.phone.trim(),
        address: shippingInfo.address.trim()
      }
    });

    await newOrder.save();

    return res.status(201).json({
      message: "Đơn hàng đã được tạo thành công!",
      order: newOrder
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Lấy danh sách tất cả đơn hàng (Admin chỉ định)
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "username")
      .sort({ createdAt: -1 });

    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Cập nhật trạng thái đơn hàng (Chỉ dành cho Admin)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const validStatuses = ["Chờ xử lý", "Đã thành công", "Đã hủy"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Trạng thái đơn hàng không hợp lệ!" });
    }

    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng!" });
    }

    order.status = status;
    await order.save();

    return res.json({
      message: "Cập nhật trạng thái đơn hàng thành công!",
      order
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
