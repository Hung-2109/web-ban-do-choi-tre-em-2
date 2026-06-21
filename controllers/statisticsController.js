const Product = require("../models/Product");
const Order = require("../models/Order");

// Thống kê tổng quan (Tổng SP, Tổng Giá Trị Kho, Tổng doanh thu, Max Price, Min Price, Avg Price)
exports.getGeneralStats = async (req, res) => {
  try {
    // 1. Thống kê sản phẩm trong kho (Tổng SP, Giá trị kho hàng)
    const productStats = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalValue: { $sum: "$price" }
        }
      }
    ]);

    // 2. Thống kê doanh thu thực tế và các chỉ số giá từ các đơn hàng "Đã thành công"
    const orderStats = await Order.aggregate([
      {
        $match: { status: "Đã thành công" }
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: "$totalAmount" },
          maxPrice: { $max: "$totalAmount" },
          minPrice: { $min: "$totalAmount" },
          avgPrice: { $avg: "$totalAmount" }
        }
      }
    ]);

    const hasProducts = productStats.length > 0;
    const hasOrders = orderStats.length > 0;

    return res.json({
      totalProducts: hasProducts ? productStats[0].totalProducts : 0,
      totalValue: hasProducts ? productStats[0].totalValue : 0, // Giá trị kho hàng
      totalRevenue: hasOrders ? orderStats[0].totalRevenue : 0,  // Doanh thu thực tế
      maxPrice: hasOrders ? orderStats[0].maxPrice : 0,
      minPrice: hasOrders ? orderStats[0].minPrice : 0,
      avgPrice: hasOrders ? Math.round(orderStats[0].avgPrice * 100) / 100 : 0
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Thống kê số lượng đơn hàng & doanh thu theo Ngày (Chỉ đơn hàng đã thành công)
exports.getStatsByDay = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $match: { status: "Đã thành công" }
      },
      {
        $group: {
          _id: { $dayOfMonth: "$createdAt" },
          totalProducts: { $sum: 1 }, // Số lượng đơn hàng
          totalValue: { $sum: "$totalAmount" } // Doanh thu
        }
      },
      {
        $project: {
          _id: 0,
          day: "$_id",
          totalProducts: 1,
          totalValue: 1
        }
      },
      { $sort: { day: 1 } }
    ]);

    return res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Thống kê số lượng đơn hàng & doanh thu theo Tháng (Chỉ đơn hàng đã thành công)
exports.getStatsByMonth = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $match: { status: "Đã thành công" }
      },
      {
        $group: {
          _id: { $month: "$createdAt" },
          totalProducts: { $sum: 1 }, // Số lượng đơn hàng
          totalValue: { $sum: "$totalAmount" } // Doanh thu
        }
      },
      {
        $project: {
          _id: 0,
          month: "$_id",
          totalProducts: 1,
          totalValue: 1
        }
      },
      { $sort: { month: 1 } }
    ]);

    return res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Thống kê số lượng đơn hàng & doanh thu theo Năm (Chỉ đơn hàng đã thành công)
exports.getStatsByYear = async (req, res) => {
  try {
    const stats = await Order.aggregate([
      {
        $match: { status: "Đã thành công" }
      },
      {
        $group: {
          _id: { $year: "$createdAt" },
          totalProducts: { $sum: 1 }, // Số lượng đơn hàng
          totalValue: { $sum: "$totalAmount" } // Doanh thu
        }
      },
      {
        $project: {
          _id: 0,
          year: "$_id",
          totalProducts: 1,
          totalValue: 1
        }
      },
      { $sort: { year: 1 } }
    ]);

    return res.json(stats);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};
