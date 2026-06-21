const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  items: [
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true
      },
      name: {
        type: String,
        required: true
      },
      price: {
        type: Number,
        required: true
      },
      quantity: {
        type: Number,
        required: true,
        min: 1
      }
    }
  ],
  shippingInfo: {
    fullName: {
      type: String,
      required: [true, "Họ và tên người nhận là bắt buộc"]
    },
    phone: {
      type: String,
      required: [true, "Số điện thoại nhận hàng là bắt buộc"]
    },
    address: {
      type: String,
      required: [true, "Địa chỉ giao hàng là bắt buộc"]
    }
  },
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ["Chờ xử lý", "Đã thành công", "Đã hủy"],
    default: "Chờ xử lý"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Order", OrderSchema);
