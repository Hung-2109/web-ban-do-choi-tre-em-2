let allAdminProducts = [];
let inventoryChart = null;
let categoryPieChart = null;

// Kiểm tra quyền truy cập Admin khi load trang
document.addEventListener("DOMContentLoaded", async () => {
  const isAuthorized = await checkAdminAuth();
  if (isAuthorized) {
    loadDashboardData();
    loadProductsTable();
    initCharts();
  }
});

// Toast thông báo
function showAdminToast(message, type = "success") {
  const toast = document.getElementById("toast-notify");
  if (!toast) return;

  toast.textContent = message;
  toast.className = `toast show ${type}`;
  
  setTimeout(() => {
    toast.className = "toast";
  }, 3000);
}

// Xác thực quyền Admin
async function checkAdminAuth() {
  try {
    const res = await fetch("/api/auth/me");
    if (!res.ok) {
      window.location.href = "/login";
      return false;
    }
    const user = await res.json();
    if (user.role !== "admin") {
      alert("Bạn không có quyền truy cập trang quản trị!");
      window.location.href = "/";
      return false;
    }
    
    // Đổ tên admin lên header
    document.getElementById("admin-username").textContent = user.username;
    return true;
  } catch (error) {
    window.location.href = "/login";
    return false;
  }
}

// Chuyển đổi qua lại giữa Dashboard, Quản lý Sản phẩm, và Quản lý Đơn hàng
function switchSection(section) {
  const secDashboard = document.getElementById("section-dashboard");
  const secProducts = document.getElementById("section-products");
  const secOrders = document.getElementById("section-orders");
  
  const linkDashboard = document.getElementById("menu-dashboard-link");
  const linkProducts = document.getElementById("menu-products-link");
  const linkOrders = document.getElementById("menu-orders-link");
  
  const title = document.getElementById("section-title");
  const subtitle = document.getElementById("section-subtitle");

  secDashboard.style.display = "none";
  secProducts.style.display = "none";
  secOrders.style.display = "none";
  
  linkDashboard.parentElement.classList.remove("active");
  linkProducts.parentElement.classList.remove("active");
  linkOrders.parentElement.classList.remove("active");

  if (section === "dashboard") {
    secDashboard.style.display = "block";
    linkDashboard.parentElement.classList.add("active");
    title.textContent = "Bảng điều khiển thống kê";
    subtitle.textContent = "Tổng quan thông tin về doanh thu và số liệu hoạt động";
    loadDashboardData(); // Refresh stats
  } else if (section === "products") {
    secProducts.style.display = "block";
    linkProducts.parentElement.classList.add("active");
    title.textContent = "Quản lý sản phẩm";
    subtitle.textContent = "Thực hiện CRUD: Thêm, sửa, xóa sản phẩm đồ chơi";
    loadProductsTable(); // Refresh table
  } else if (section === "orders") {
    secOrders.style.display = "block";
    linkOrders.parentElement.classList.add("active");
    title.textContent = "Quản lý đơn hàng";
    subtitle.textContent = "Xem danh sách các đơn hàng bé đã đặt mua";
    loadOrdersTable(); // Refresh orders table
  }
}

// Tải số liệu thống kê tổng quan
async function loadDashboardData() {
  try {
    const res = await fetch("/api/statistics");
    if (!res.ok) return;
    const stats = await res.json();

    document.getElementById("stat-total-products").textContent = stats.totalProducts;
    document.getElementById("stat-total-value").textContent = formatVND(stats.totalValue);
    
    const revEl = document.getElementById("stat-total-revenue");
    if (revEl) {
      revEl.textContent = formatVND(stats.totalRevenue);
    }
    
    document.getElementById("stat-max-price").textContent = formatVND(stats.maxPrice);
    document.getElementById("stat-min-price").textContent = formatVND(stats.minPrice);
    document.getElementById("stat-avg-price").textContent = formatVND(stats.avgPrice);

    await loadStatisticsTables();
  } catch (error) {
    console.error("Lỗi tải thông tin thống kê:", error);
  }
}

// Tải số liệu thống kê cho 3 bảng (Ngày, Tháng, Năm)
async function loadStatisticsTables() {
  try {
    // 1. Thống kê theo ngày
    const resDay = await fetch("/api/statistics/day");
    const tbodyDay = document.getElementById("tbody-stats-day");
    if (resDay.ok && tbodyDay) {
      const statsDay = await resDay.json();
      tbodyDay.innerHTML = statsDay.map(item => `
        <tr>
          <td>Ngày ${item.day}</td>
          <td style="text-align: center;">${item.totalProducts}</td>
          <td style="text-align: right; font-weight: 600; color: var(--primary);">${formatVND(item.totalValue)}</td>
        </tr>
      `).join("") || `<tr><td colspan="3" style="text-align: center; color: var(--text-muted); padding: 15px;">Không có dữ liệu</td></tr>`;
    }

    // 2. Thống kê theo tháng
    const resMonth = await fetch("/api/statistics/month");
    const tbodyMonth = document.getElementById("tbody-stats-month");
    if (resMonth.ok && tbodyMonth) {
      const statsMonth = await resMonth.json();
      tbodyMonth.innerHTML = statsMonth.map(item => `
        <tr>
          <td>Tháng ${item.month}</td>
          <td style="text-align: center;">${item.totalProducts}</td>
          <td style="text-align: right; font-weight: 600; color: var(--secondary);">${formatVND(item.totalValue)}</td>
        </tr>
      `).join("") || `<tr><td colspan="3" style="text-align: center; color: var(--text-muted); padding: 15px;">Không có dữ liệu</td></tr>`;
    }

    // 3. Thống kê theo năm
    const resYear = await fetch("/api/statistics/year");
    const tbodyYear = document.getElementById("tbody-stats-year");
    if (resYear.ok && tbodyYear) {
      const statsYear = await resYear.json();
      tbodyYear.innerHTML = statsYear.map(item => `
        <tr>
          <td>Năm ${item.year}</td>
          <td style="text-align: center;">${item.totalProducts}</td>
          <td style="text-align: right; font-weight: 600; color: #a55eea;">${formatVND(item.totalValue)}</td>
        </tr>
      `).join("") || `<tr><td colspan="3" style="text-align: center; color: var(--text-muted); padding: 15px;">Không có dữ liệu</td></tr>`;
    }
  } catch (error) {
    console.error("Lỗi tải bảng thống kê:", error);
  }
}

// Khởi tạo các biểu đồ Chart.js ban đầu
function initCharts() {
  // Biểu đồ xu hướng doanh thu & đơn hàng (Line Chart)
  const ctxLine = document.getElementById("inventoryChart").getContext("2d");
  inventoryChart = new Chart(ctxLine, {
    type: "line",
    data: {
      labels: [],
      datasets: [
        {
          label: "Doanh thu bán hàng (VND)",
          data: [],
          borderColor: "#ff6f61",
          backgroundColor: "rgba(255, 111, 97, 0.1)",
          borderWidth: 3,
          fill: true,
          tension: 0.3
        },
        {
          label: "Số lượng đơn hàng",
          data: [],
          borderColor: "#4ecdc4",
          backgroundColor: "rgba(78, 205, 196, 0.1)",
          borderWidth: 3,
          fill: false,
          tension: 0.3,
          yAxisID: "y1"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          type: "linear",
          display: true,
          position: "left",
          title: {
            display: true,
            text: "Doanh thu (VND)"
          }
        },
        y1: {
          type: "linear",
          display: true,
          position: "right",
          grid: {
            drawOnChartArea: false // Không vẽ lưới chồng lên nhau
          },
          title: {
            display: true,
            text: "Số lượng đơn hàng"
          }
        }
      }
    }
  });

  // Biểu đồ Pie phân bố danh mục
  const ctxPie = document.getElementById("categoryPieChart").getContext("2d");
  categoryPieChart = new Chart(ctxPie, {
    type: "doughnut",
    data: {
      labels: ["🧸 Gấu bông", "🚗 Xe điều khiển", "🧩 Giáo dục", "🎨 Sáng tạo"],
      datasets: [
        {
          data: [0, 0, 0, 0],
          backgroundColor: ["#ff6f61", "#4ecdc4", "#ffe66d", "#a55eea"],
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom"
        }
      }
    }
  });

  // Load data vào biểu đồ
  updateChartData();
}

// Cập nhật dữ liệu biểu đồ dựa trên bộ lọc ngày/tháng/năm
async function updateChartData() {
  const filterType = document.getElementById("chart-filter").value; // day, month, year
  try {
    const res = await fetch(`/api/statistics/${filterType}`);
    if (!res.ok) return;
    const statsData = await res.json();

    let labels = [];
    let totalValues = [];
    let counts = [];

    statsData.forEach(item => {
      if (filterType === "day") {
        labels.push("Ngày " + item.day);
      } else if (filterType === "month") {
        labels.push("Tháng " + item.month);
      } else if (filterType === "year") {
        labels.push("Năm " + item.year);
      }
      totalValues.push(item.totalValue);
      counts.push(item.totalProducts);
    });

    // Cập nhật Line chart
    inventoryChart.data.labels = labels;
    inventoryChart.data.datasets[0].data = totalValues;
    inventoryChart.data.datasets[1].data = counts;
    inventoryChart.update();

    // Cập nhật Pie chart
    await updatePieChartData();
  } catch (error) {
    console.error("Lỗi tải dữ liệu biểu đồ:", error);
  }
}

// Phân tích dữ liệu danh mục để đổ vào Pie Chart
async function updatePieChartData() {
  try {
    const res = await fetch("/api/products");
    if (!res.ok) return;
    const prods = await res.json();

    const counts = {
      "Do-choi-nhoi-bong": 0,
      "Do-choi-dieu-khien": 0,
      "Do-choi-giao-duc": 0,
      "Do-choi-sang-tao": 0
    };

    prods.forEach(p => {
      if (counts[p.category] !== undefined) {
        counts[p.category]++;
      }
    });

    categoryPieChart.data.datasets[0].data = [
      counts["Do-choi-nhoi-bong"],
      counts["Do-choi-dieu-khien"],
      counts["Do-choi-giao-duc"],
      counts["Do-choi-sang-tao"]
    ];
    categoryPieChart.update();
  } catch (error) {
    console.error("Lỗi cập nhật Pie Chart:", error);
  }
}

// Tải bảng danh sách sản phẩm quản trị
async function loadProductsTable(searchTerm = "") {
  const tbody = document.getElementById("admin-product-tbody");
  if (!tbody) return;

  try {
    let url = "/api/products";
    if (searchTerm) {
      url = `/api/products/search?q=${encodeURIComponent(searchTerm)}`;
    }
    const res = await fetch(url);
    allAdminProducts = await res.json();

    const catNames = {
      "Do-choi-nhoi-bong": "🧸 Đồ chơi nhồi bông",
      "Do-choi-dieu-khien": "🚗 Đồ chơi điều khiển",
      "Do-choi-giao-duc": "🧩 Đồ chơi giáo dục",
      "Do-choi-sang-tao": "🎨 Đồ chơi sáng tạo"
    };

    if (allAdminProducts.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 30px;">
            Không tìm thấy sản phẩm nào!
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = allAdminProducts.map(p => {
      const dateFormatted = new Date(p.createdAt).toLocaleDateString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      });

      return `
        <tr>
          <td>
            <div class="td-product">
              <img src="${p.image || 'https://images.unsplash.com/photo-1559251606-c623743a6d76?w=500'}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1559251606-c623743a6d76?w=500'">
            </div>
          </td>
          <td><span class="td-product-name">${p.name}</span></td>
          <td><span class="td-category">${catNames[p.category] || p.category}</span></td>
          <td><strong style="color: var(--primary);">${formatVND(p.price)}</strong></td>
          <td><div style="max-height: 50px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 250px;">${p.description || "Không có mô tả."}</div></td>
          <td>${dateFormatted}</td>
          <td>
            <div class="td-actions">
              <button class="action-btn btn-edit" title="Sửa sản phẩm" onclick="openEditModal('${p._id}')"><i class="fa-regular fa-pen-to-square"></i></button>
              <button class="action-btn btn-delete" title="Xóa sản phẩm" onclick="deleteProduct('${p._id}')"><i class="fa-regular fa-trash-can"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join("");
  } catch (error) {
    console.error("Lỗi tải danh sách sản phẩm quản trị:", error);
  }
}

// Tìm kiếm sản phẩm phía Admin
function handleAdminSearch() {
  const query = document.getElementById("admin-search-input").value.trim();
  loadProductsTable(query);
}

// Mở modal Thêm sản phẩm
function openCreateModal() {
  document.getElementById("modal-title").textContent = "Thêm sản phẩm đồ chơi mới";
  document.getElementById("product-id").value = "";
  document.getElementById("product-name").value = "";
  document.getElementById("product-price").value = "";
  document.getElementById("product-category").value = "";
  document.getElementById("product-image").value = "";
  document.getElementById("product-desc").value = "";
  document.getElementById("btn-submit-product").textContent = "Thêm sản phẩm";
  
  openModal("product-modal");
}

// Mở modal Sửa sản phẩm
async function openEditModal(productId) {
  try {
    const res = await fetch(`/api/products/${productId}`);
    if (!res.ok) return;
    const p = await res.json();

    document.getElementById("modal-title").textContent = "Cập nhật sản phẩm";
    document.getElementById("product-id").value = p._id;
    document.getElementById("product-name").value = p.name;
    document.getElementById("product-price").value = p.price;
    document.getElementById("product-category").value = p.category;
    document.getElementById("product-image").value = p.image || "";
    document.getElementById("product-desc").value = p.description || "";
    document.getElementById("btn-submit-product").textContent = "Lưu thay đổi";

    openModal("product-modal");
  } catch (error) {
    console.error("Lỗi tải chi tiết sản phẩm để sửa:", error);
  }
}

// Xử lý gửi Form (Thêm hoặc Sửa sản phẩm)
document.getElementById("product-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const id = document.getElementById("product-id").value;
  const name = document.getElementById("product-name").value.trim();
  const price = Number(document.getElementById("product-price").value);
  const category = document.getElementById("product-category").value;
  const image = document.getElementById("product-image").value.trim();
  const description = document.getElementById("product-desc").value.trim();

  const payload = { name, price, category, image, description };

  try {
    let res;
    if (id) {
      // Sửa sản phẩm
      res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    } else {
      // Thêm sản phẩm mới
      res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    }

    const data = await res.json();
    if (res.ok) {
      showAdminToast(id ? "Đã cập nhật sản phẩm!" : "Đã thêm sản phẩm mới thành công!");
      closeModal("product-modal");
      loadProductsTable();
      loadDashboardData();
      updatePieChartData();
    } else {
      showAdminToast(data.message || "Lưu sản phẩm thất bại!", "error");
    }
  } catch (error) {
    showAdminToast("Lỗi hệ thống khi lưu sản phẩm!", "error");
  }
});

// Xóa sản phẩm - Mở modal xác nhận
function deleteProduct(productId) {
  document.getElementById("delete-product-id").value = productId;
  openModal("confirm-delete-modal");
}

// Thực hiện xóa sản phẩm sau khi đã xác nhận từ modal
async function submitDeleteProduct() {
  const productId = document.getElementById("delete-product-id").value;
  closeModal("confirm-delete-modal");

  try {
    const res = await fetch(`/api/products/${productId}`, {
      method: "DELETE"
    });
    const data = await res.json();

    if (res.ok) {
      showAdminToast("Xóa sản phẩm thành công!");
      loadProductsTable();
      loadDashboardData();
      updatePieChartData();
    } else {
      showAdminToast(data.message || "Xóa sản phẩm thất bại!", "error");
    }
  } catch (error) {
    showAdminToast("Lỗi hệ thống khi xóa sản phẩm!", "error");
  }
}

// Đăng xuất tài khoản admin
async function logoutAdmin() {
  try {
    const res = await fetch("/api/auth/logout", { method: "POST" });
    if (res.ok) {
      localStorage.removeItem("user");
      window.location.href = "/";
    }
  } catch (error) {
    console.error("Lỗi đăng xuất admin:", error);
  }
}

/* COMMON UTILS */
function formatVND(price) {
  return price.toLocaleString('vi-VN') + ' VND';
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add("active");
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove("active");
}

// Đóng modal khi click ra ngoài vùng modal content
window.onclick = function(event) {
  const productModal = document.getElementById("product-modal");
  const confirmDeleteModal = document.getElementById("confirm-delete-modal");
  
  if (event.target === productModal) {
    productModal.classList.remove("active");
  }
  if (event.target === confirmDeleteModal) {
    confirmDeleteModal.classList.remove("active");
  }
};

// Tải danh sách đơn hàng đặt mua
async function loadOrdersTable() {
  const tbody = document.getElementById("admin-orders-tbody");
  if (!tbody) return;

  try {
    const res = await fetch("/api/orders");
    if (!res.ok) return;
    const orders = await res.json();

    if (orders.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="text-align: center; color: var(--text-muted); padding: 30px;">
            Chưa có đơn hàng nào được đặt mua!
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = orders.map(order => {
      const dateFormatted = new Date(order.createdAt).toLocaleString("vi-VN", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      });

      const itemsList = order.items.map(item => `
        <div style="font-size: 13px; margin-bottom: 4px;">
          <strong>${item.name}</strong> x ${item.quantity} (${formatVND(item.price)})
        </div>
      `).join("");

      const currentStatus = order.status || "Chờ xử lý";
      const shipInfo = order.shippingInfo ? `
        <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px; font-weight: normal; line-height: 1.3;">
          <div style="margin-bottom: 2px;"><i class="fa-solid fa-address-card" style="font-size: 10px; width: 12px;"></i> ${order.shippingInfo.fullName}</div>
          <div style="margin-bottom: 2px;"><i class="fa-solid fa-phone" style="font-size: 10px; width: 12px;"></i> ${order.shippingInfo.phone}</div>
          <div><i class="fa-solid fa-location-dot" style="font-size: 10px; width: 12px;"></i> ${order.shippingInfo.address}</div>
        </div>
      ` : `<div style="font-size: 11px; color: var(--text-muted); font-style: italic; margin-top: 4px;">Chưa có thông tin nhận hàng</div>`;

      return `
        <tr>
          <td><code style="font-size: 12px; font-weight: 600; color: var(--secondary);">${order._id}</code></td>
          <td>
            <span style="font-weight: 600;"><i class="fa-solid fa-user" style="color: var(--primary); font-size: 13px; margin-right: 5px;"></i>${order.user?.username || "Ẩn danh"}</span>
            ${shipInfo}
          </td>
          <td>${itemsList}</td>
          <td><strong style="color: var(--primary); font-size: 15px;">${formatVND(order.totalAmount)}</strong></td>
          <td style="font-size: 13px; color: var(--text-muted);">${dateFormatted}</td>
          <td style="text-align: center;">
            <select class="form-control" onchange="updateOrderStatus('${order._id}', this.value)" style="padding: 5px 10px; border-radius: 20px; font-weight: 600; font-size: 13px; cursor: pointer; transition: all 0.2s; ${getStatusStyle(currentStatus)}">
              <option value="Chờ xử lý" ${currentStatus === "Chờ xử lý" ? "selected" : ""}>Chờ xử lý</option>
              <option value="Đã thành công" ${currentStatus === "Đã thành công" ? "selected" : ""}>Đã thành công</option>
              <option value="Đã hủy" ${currentStatus === "Đã hủy" ? "selected" : ""}>Đã hủy</option>
            </select>
          </td>
        </tr>
      `;
    }).join("");
  } catch (error) {
    console.error("Lỗi tải danh sách đơn hàng:", error);
    tbody.innerHTML = `
      <tr>
        <td colspan="6" style="text-align: center; color: var(--danger); padding: 30px;">
          Lỗi hệ thống khi tải danh sách đơn hàng!
        </td>
      </tr>
    `;
  }
}

// Lấy style màu sắc theo trạng thái đơn hàng
function getStatusStyle(status) {
  if (status === "Chờ xử lý") return "background-color: #fff9db; color: #f59f00; border: 1px solid #ffe066;";
  if (status === "Đã thành công") return "background-color: #ebfbee; color: #37b24d; border: 1px solid #b2f2bb;";
  if (status === "Đã hủy") return "background-color: #fff5f5; color: #f03e3e; border: 1px solid #ffc9c9;";
  return "";
}

// Cập nhật trạng thái đơn hàng gửi lên API
async function updateOrderStatus(orderId, newStatus) {
  try {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ status: newStatus })
    });

    const data = await res.json();

    if (res.ok) {
      showAdminToast("Đã cập nhật trạng thái đơn hàng thành công!");
      // Tải lại bảng đơn hàng và cập nhật dashboard (bao gồm tổng doanh thu, biểu đồ)
      loadOrdersTable();
      loadDashboardData();
    } else {
      showAdminToast(data.message || "Cập nhật trạng thái đơn hàng thất bại!", "error");
    }
  } catch (error) {
    console.error("Lỗi cập nhật trạng thái đơn hàng:", error);
    showAdminToast("Lỗi hệ thống khi cập nhật trạng thái!", "error");
  }
}
