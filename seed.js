require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const Product = require("./models/Product");
const Order = require("./models/Order");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/KidToyStore";

async function seed() {
  try {
    console.log("⏳ Đang kết nối tới MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Kết nối MongoDB thành công!");

    // 1. Dọn dẹp dữ liệu cũ
    console.log("🧹 Đang dọn dẹp cơ sở dữ liệu (xóa toàn bộ Users và Products)...");
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log("✅ Đã dọn sạch cơ sở dữ liệu!");

    // 2. Nạp tài khoản mẫu (Admin & User)
    console.log("👥 Đang tạo tài khoản mẫu...");
    const adminSalt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash("admin123", adminSalt);
    await User.create({
      username: "admin",
      password: adminPassword,
      role: "admin"
    });
    console.log("🔑 Tạo tài khoản Admin thành công: admin / admin123");

    const userSalt = await bcrypt.genSalt(10);
    const userPassword = await bcrypt.hash("user123", userSalt);
    await User.create({
      username: "user",
      password: userPassword,
      role: "user"
    });
    console.log("🔑 Tạo tài khoản User thành công: user / user123");

    // 3. Nạp 20 sản phẩm đồ chơi mẫu
    console.log("🧸 Đang nạp danh sách 20 sản phẩm đồ chơi mẫu...");
    const sampleProducts = [
      {
        name: "Gấu Bông Teddy Khổng Lồ",
        price: 250000,
        category: "Do-choi-nhoi-bong",
        description: "Gấu bông Teddy siêu mịn, ôm cực ấm, kích thước lớn 1m2 thích hợp làm quà tặng cho bé.",
        image: "/image/gau.jpg",
        createdAt: new Date("2026-03-12T10:00:00Z")
      },
      {
        name: "Thỏ Bông Tai Dài Đáng Yêu",
        price: 120000,
        category: "Do-choi-nhoi-bong",
        description: "Chú thỏ bông tai dài mềm mại, không xơ bông, an toàn tuyệt đối cho làn da bé.",
        image: "/image/tho.jpg",
        createdAt: new Date("2026-04-12T14:00:00Z")
      },
      {
        name: "Siêu Xe Đua Điều Khiển Từ Xa Địa Hình",
        price: 450000,
        category: "Do-choi-dieu-khien",
        description: "Xe đua địa hình điều khiển từ xa sóng 2.4Ghz siêu mạnh, chống va đập, vượt địa hình tốt.",
        image: "/image/xe.jpg",
        createdAt: new Date("2026-05-12T09:00:00Z")
      },
      {
        name: "Máy Bay Trực Thăng Cảm Biến Tay",
        price: 195000,
        category: "Do-choi-dieu-khien",
        description: "Máy bay trực thăng mini có bộ cảm biến thông minh bằng bàn tay, dễ dàng bay lượn trong nhà.",
        image: "/image/maybay.jpg",
        createdAt: new Date("2026-05-28T16:00:00Z")
      },
      {
        name: "Bộ Lắp Ráp Lego Lâu Đài Cổ Tích",
        price: 320000,
        category: "Do-choi-giao-duc",
        description: "Bộ lắp ráp Lego với 500 mảnh ghép nhiều màu sắc, giúp bé thỏa sức sáng tạo và tư duy logic.",
        image: "/image/lego.jpg",
        createdAt: new Date("2026-06-05T10:00:00Z")
      },
      {
        name: "Bảng Gỗ Chữ Cái Tiếng Việt Thông Minh",
        price: 95000,
        category: "Do-choi-giao-duc",
        description: "Bảng gỗ xếp chữ cái tiếng Việt trực quan, giúp bé làm quen sớm với mặt chữ và phát âm.",
        image: "/image/banggo.jpg",
        createdAt: new Date("2026-06-09T11:00:00Z")
      },
      {
        name: "Hộp Bút Màu Vẽ Đa Năng 150 Chi Tiết",
        price: 150000,
        category: "Do-choi-sang-tao",
        description: "Bộ màu vẽ đa năng bao gồm màu sáp, màu nước, chì màu... giúp phát triển tư duy nghệ thuật của trẻ.",
        image: "/image/butmau.jpg",
        createdAt: new Date("2026-06-11T13:00:00Z")
      },
      {
        name: "Bộ Đất Sét Nặn Tạo Hình 24 Màu Kèm Khuôn",
        price: 85000,
        category: "Do-choi-sang-tao",
        description: "Đất sét siêu nhẹ tự khô, không dính tay, đi kèm các bộ khuôn tạo hình ngộ nghĩnh.",
        image: "/image/datset.jpg",
        createdAt: new Date("2026-06-12T08:30:00Z")
      },
      {
        name: "Bộ Thẻ Học Flashcard Thế Giới Xung Quanh",
        price: 110000,
        category: "Do-choi-giao-duc",
        description: "Bộ 100 thẻ học thông minh song ngữ Anh-Việt về động vật, xe cộ, rau củ quả cho bé từ 1-5 tuổi.",
        image: "/image/flashcard.jpg",
        createdAt: new Date("2026-06-12T09:45:00Z")
      },
      {
        name: "Bộ Câu Cá Nam Châm Bằng Gỗ Cao Cấp",
        price: 165000,
        category: "Do-choi-giao-duc",
        description: "Trò chơi câu cá nam châm bằng gỗ sồi bo góc tròn, rèn luyện tính kiên nhẫn và khéo léo cho trẻ.",
        image: "/image/cauca.jpg",
        createdAt: new Date("2026-06-12T11:15:00Z")
      },
      {
        name: "Búp Bê Công Chúa Elsa Dễ Thương",
        price: 180000,
        category: "Do-choi-nhoi-bong",
        description: "Búp bê Elsa bằng vải mềm mại cao cấp, mặc váy lấp lánh cực xinh cho bé gái.",
        image: "/image/bupbe.jpg",
        createdAt: new Date("2025-11-12T10:00:00Z")
      },
      {
        name: "Robot Biến Hình Transformer Siêu Ngầu",
        price: 290000,
        category: "Do-choi-dieu-khien",
        description: "Robot biến hình thành ô tô cảnh sát chỉ với một nút nhấn, có đèn nhạc sống động.",
        image: "/image/robot.jpg",
        createdAt: new Date("2025-12-25T15:00:00Z")
      },
      {
        name: "Bộ Xếp Hình Nam Châm Magformers",
        price: 380000,
        category: "Do-choi-giao-duc",
        description: "Bộ xếp hình thông minh 64 chi tiết từ tính giúp kích thích tư duy hình học không gian.",
        image: "/image/lego.jpg",
        createdAt: new Date("2026-01-05T09:00:00Z")
      },
      {
        name: "Bàn Vẽ Tranh Chiếu Sáng Thông Minh",
        price: 210000,
        category: "Do-choi-sang-tao",
        description: "Đèn chiếu tạo hình vẽ lên bàn giúp bé dễ dàng vẽ theo các nhân vật hoạt hình đáng yêu.",
        image: "/image/banve.jpg",
        createdAt: new Date("2026-02-18T14:30:00Z")
      },
      {
        name: "Bóng Hải Tặc Đâm Kiếm Vui Nhộn",
        price: 75000,
        category: "Do-choi-sang-tao",
        description: "Trò chơi gia đình cực kỳ hồi hộp và vui nhộn với chú hải tặc trong thùng gỗ.",
        image: "/image/haitac.jpg",
        createdAt: new Date("2026-03-20T11:00:00Z")
      },
      {
        name: "Đàn Piano Mini Phát Nhạc Cho Bé",
        price: 310000,
        category: "Do-choi-giao-duc",
        description: "Đàn piano phím bấm êm ái tích hợp âm thanh của các loài động vật giúp phát triển thị giác và thính giác.",
        image: "/image/piano.jpg",
        createdAt: new Date("2026-04-08T16:15:00Z")
      },
      {
        name: "Bộ Đồ Chơi Nấu Ăn 36 Chi Tiết",
        price: 140000,
        category: "Do-choi-sang-tao",
        description: "Bộ đồ bếp thu nhỏ đầy đủ xoong nồi, bếp ga và rau củ bằng nhựa nguyên sinh an toàn.",
        image: "/image/nauan.jpg",
        createdAt: new Date("2026-05-14T08:00:00Z")
      },
      {
        name: "Rubik Ngọc Bích Xoay Siêu Mượt",
        price: 55000,
        category: "Do-choi-giao-duc",
        description: "Rubik 3x3 chất liệu nhựa nhám cao cấp, xoay cực nhạy giúp rèn luyện trí nhớ và đôi tay khéo léo.",
        image: "/image/rubik.jpg",
        createdAt: new Date("2026-06-02T10:45:00Z")
      },
      {
        name: "Bộ Mô Hình Động Vật Hoang Dã",
        price: 125000,
        category: "Do-choi-giao-duc",
        description: "Gồm 12 con thú rừng được đúc tinh xảo giúp bé phân biệt và học tập thế giới tự nhiên.",
        image: "/image/dongvat.jpg",
        createdAt: new Date("2026-06-10T13:20:00Z")
      },
      {
        name: "Cát Động Lực Tạo Hình Vũ Trụ",
        price: 95000,
        category: "Do-choi-sang-tao",
        description: "Cát động lực mềm dẻo không độc hại kèm bể bơm phao và các xô tạo hình lâu đài cát.",
        image: "/image/catdongluc.jpg",
        createdAt: new Date("2026-06-12T15:30:00Z")
      }
    ];

    await Product.insertMany(sampleProducts);
    console.log("✅ Đã nạp thành công 20 sản phẩm đồ chơi mẫu!");

    // 4. Nạp đơn hàng mẫu
    console.log("📦 Đang nạp danh sách đơn hàng mẫu...");
    await Order.deleteMany({});
    
    // Tìm tài khoản user vừa tạo để gán cho đơn hàng
    const seededUser = await User.findOne({ username: "user" });
    const seededProducts = await Product.find({});
    
    const sampleOrders = [
      {
        user: seededUser._id,
        items: [
          {
            product: seededProducts[0]._id, // Gấu Bông Teddy
            name: seededProducts[0].name,
            price: seededProducts[0].price,
            quantity: 1
          }
        ],
        shippingInfo: {
          fullName: "Nguyễn Hoàng Nam",
          phone: "0912345678",
          address: "456 Đường Nguyễn Trãi, Quận 5, TP. HCM"
        },
        totalAmount: seededProducts[0].price,
        status: "Đã thành công",
        createdAt: new Date("2026-03-15T10:00:00Z")
      },
      {
        user: seededUser._id,
        items: [
          {
            product: seededProducts[1]._id, // Thỏ Bông Tai Dài
            name: seededProducts[1].name,
            price: seededProducts[1].price,
            quantity: 1
          }
        ],
        shippingInfo: {
          fullName: "Trần Thị Mai",
          phone: "0987654321",
          address: "789 Đường Lê Lợi, Quận 1, TP. Đà Nẵng"
        },
        totalAmount: seededProducts[1].price,
        status: "Đã thành công",
        createdAt: new Date("2026-04-18T14:30:00Z")
      },
      {
        user: seededUser._id,
        items: [
          {
            product: seededProducts[2]._id, // Siêu Xe Đua
            name: seededProducts[2].name,
            price: seededProducts[2].price,
            quantity: 1
          },
          {
            product: seededProducts[3]._id, // Máy Bay Trực Thăng
            name: seededProducts[3].name,
            price: seededProducts[3].price,
            quantity: 1
          }
        ],
        shippingInfo: {
          fullName: "Phạm Minh Hoàng",
          phone: "0905123456",
          address: "101 Phố Huế, Quận Hai Bà Trưng, Hà Nội"
        },
        totalAmount: seededProducts[2].price + seededProducts[3].price,
        status: "Đã thành công",
        createdAt: new Date("2026-05-20T09:15:00Z")
      },
      {
        user: seededUser._id,
        items: [
          {
            product: seededProducts[4]._id, // Bộ Lắp Ráp Lego
            name: seededProducts[4].name,
            price: seededProducts[4].price,
            quantity: 2
          }
        ],
        shippingInfo: {
          fullName: "Lê Thanh Sơn",
          phone: "0933445566",
          address: "12 Đường 3/2, Quận 10, TP. HCM"
        },
        totalAmount: seededProducts[4].price * 2,
        status: "Đã thành công",
        createdAt: new Date("2026-06-10T11:00:00Z")
      },
      {
        user: seededUser._id,
        items: [
          {
            product: seededProducts[5]._id, // Bảng Gỗ Chữ Cái
            name: seededProducts[5].name,
            price: seededProducts[5].price,
            quantity: 1
          }
        ],
        shippingInfo: {
          fullName: "Nguyễn Thị Kim Oanh",
          phone: "0977889900",
          address: "55 Đường Hùng Vương, TP. Nha Trang, Khánh Hòa"
        },
        totalAmount: seededProducts[5].price,
        status: "Chờ xử lý",
        createdAt: new Date("2026-06-14T08:00:00Z")
      }
    ];

    await Order.insertMany(sampleOrders);
    console.log("✅ Đã nạp thành công 5 đơn hàng mẫu!");
    console.log("🎉 Hoàn thành nạp dữ liệu mẫu thành công!");
  } catch (error) {
    console.error("❌ Lỗi trong quá trình nạp dữ liệu:", error);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Đã ngắt kết nối MongoDB. Thoát...");
    process.exit(0);
  }
}

seed();
