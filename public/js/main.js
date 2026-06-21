let products = [];
let cart = [];

// Khi trang load xong
document.addEventListener("DOMContentLoaded", async () => {
  await fetchProducts();
  
  // Kiểm tra query parameter ?cat= trên URL để lọc tự động
  const urlParams = new URLSearchParams(window.location.search);
  const cat = urlParams.get("cat");
  if (cat) {
    const cards = document.querySelectorAll(".category-card-grid .cat-card");
    cards.forEach(card => {
      if (card.getAttribute("onclick").includes(`'${cat}'`)) {
        filterCategoryCard(cat, card);
      }
    });
  }
  
  initCart();
  initCarousel();
});

// Hàm lấy tất cả sản phẩm
async function fetchProducts() {
  const grid = document.getElementById("product-grid");
  try {
    const res = await fetch("/api/products");
    products = await res.json();
    renderProducts(products);
  } catch (error) {
    grid.innerHTML = `
      <div style="text-align: center; grid-column: 1/-1; padding: 40px; color: var(--danger);">
        <i class="fa-solid fa-triangle-exclamation" style="font-size: 32px; margin-bottom: 10px;"></i>
        <p>Lỗi tải dữ liệu sản phẩm. Vui lòng tải lại trang!</p>
      </div>
    `;
    console.error("Lỗi tải sản phẩm:", error);
  }
}

// Render danh sách sản phẩm lên Grid
function renderProducts(productList) {
  const grid = document.getElementById("product-grid");
  if (!grid) return;

  if (productList.length === 0) {
    grid.innerHTML = `
      <div style="text-align: center; grid-column: 1/-1; padding: 40px; color: var(--text-muted);">
        <i class="fa-regular fa-face-frown" style="font-size: 32px; margin-bottom: 10px;"></i>
        <p>Không tìm thấy món đồ chơi nào phù hợp!</p>
      </div>
    `;
    return;
  }

  // Chuyển đổi slug tên danh mục sang tên hiển thị tiếng Việt
  const catNames = {
    "Do-choi-nhoi-bong": "🧸 Đồ chơi nhồi bông",
    "Do-choi-dieu-khien": "🚗 Đồ chơi điều khiển",
    "Do-choi-giao-duc": "🧩 Đồ chơi giáo dục",
    "Do-choi-sang-tao": "🎨 Đồ chơi sáng tạo"
  };

  grid.innerHTML = productList.map(p => `
    <div class="product-card">
      <div class="product-image-wrapper">
        <span class="product-badge">${catNames[p.category] || p.category}</span>
        <img src="${p.image || 'https://images.unsplash.com/photo-1559251606-c623743a6d76?w=500'}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1559251606-c623743a6d76?w=500'">
      </div>
      <div class="product-info">
        <h4 class="product-name">${p.name}</h4>
        <p class="product-description">${p.description || 'Không có mô tả cho sản phẩm này.'}</p>
        <p class="product-price">${formatVND(p.price)}</p>
        <div class="product-actions">
          <button class="btn btn-outline" onclick="viewDetails('${p._id}')"><i class="fa-solid fa-eye"></i> Chi tiết</button>
          <button class="btn btn-primary" onclick="addToCart('${p._id}')"><i class="fa-solid fa-cart-plus"></i> Chọn mua</button>
        </div>
      </div>
    </div>
  `).join("");
}

// Lọc sản phẩm theo danh mục
function filterCategory(category) {
  // Đổi active class cho pill button
  const pills = document.querySelectorAll("#category-filters .category-pill");
  pills.forEach(pill => {
    if (pill.getAttribute("onclick").includes(`'${category}'`)) {
      pill.classList.add("active");
    } else {
      pill.classList.remove("active");
    }
  });

  if (category === "all") {
    renderProducts(products);
  } else {
    const filtered = products.filter(p => p.category === category);
    renderProducts(filtered);
  }
}

// Xử lý tìm kiếm sản phẩm
async function handleSearch() {
  const searchInput = document.getElementById("search-input");
  const query = searchInput.value.trim();

  // Reset category filters active state
  const pills = document.querySelectorAll("#category-filters .category-pill");
  pills.forEach((p, idx) => {
    if (idx === 0) p.classList.add("active");
    else p.classList.remove("active");
  });

  try {
    const res = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
    const results = await res.json();
    renderProducts(results);
  } catch (error) {
    console.error("Lỗi tìm kiếm sản phẩm:", error);
  }
}

// Lắng nghe phím Enter trong ô tìm kiếm
document.getElementById("search-input")?.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    handleSearch();
  }
});

// Xem chi tiết sản phẩm qua Modal
async function viewDetails(productId) {
  try {
    const res = await fetch(`/api/products/${productId}`);
    if (!res.ok) return;
    const p = await res.json();

    const catNames = {
      "Do-choi-nhoi-bong": "🧸 Đồ chơi nhồi bông",
      "Do-choi-dieu-khien": "🚗 Đồ chơi điều khiển",
      "Do-choi-giao-duc": "🧩 Đồ chơi giáo dục",
      "Do-choi-sang-tao": "🎨 Đồ chơi sáng tạo"
    };

    document.getElementById("modal-product-img").src = p.image || 'https://images.unsplash.com/photo-1559251606-c623743a6d76?w=500';
    document.getElementById("modal-product-category").textContent = catNames[p.category] || p.category;
    document.getElementById("modal-product-name").textContent = p.name;
    document.getElementById("modal-product-price").textContent = formatVND(p.price);
    document.getElementById("modal-product-desc").textContent = p.description || "Chưa có mô tả cho sản phẩm này.";
    
    // Nút mua trong modal
    const addCartBtn = document.getElementById("modal-add-cart-btn");
    addCartBtn.onclick = () => {
      addToCart(p._id);
      closeModal("detail-modal");
    };

    openModal("detail-modal");
  } catch (error) {
    console.error("Lỗi tải chi tiết sản phẩm:", error);
  }
}

/* CARTS FUNCTIONALITIES */
function initCart() {
  const localCart = localStorage.getItem("cart");
  if (localCart) {
    cart = JSON.parse(localCart);
    updateCartCount();
  }
}

function addToCart(productId) {
  const p = products.find(prod => prod._id === productId);
  if (!p) return;

  // Kiểm tra sản phẩm đã có trong giỏ hàng chưa
  const existingItemIndex = cart.findIndex(item => item.product._id === productId);
  if (existingItemIndex > -1) {
    cart[existingItemIndex].quantity += 1;
  } else {
    cart.push({ product: p, quantity: 1 });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  showToast(`Đã thêm "${p.name}" vào giỏ hàng!`, "success");
}

function updateCartCount() {
  const countSpan = document.getElementById("cart-count");
  if (!countSpan) return;
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
  countSpan.textContent = totalQty;
}

function openCart() {
  // Reset modal UI về phần xem giỏ hàng khi mở
  const mainWrap = document.getElementById("cart-main-wrapper");
  const checkWrap = document.getElementById("cart-checkout-wrapper");
  if (mainWrap && checkWrap) {
    mainWrap.style.display = "block";
    checkWrap.style.display = "none";
    const btnBack = document.getElementById("btn-cart-back");
    if (btnBack) {
      btnBack.textContent = "Tiếp tục mua sắm";
      btnBack.setAttribute("onclick", "closeModal('cart-modal')");
    }
    const btnNext = document.getElementById("btn-cart-next");
    if (btnNext) {
      btnNext.innerHTML = '<i class="fa-solid fa-circle-check"></i> Thanh toán';
    }
  }
  renderCartModal();
  openModal("cart-modal");
}

function backToCart() {
  document.getElementById("cart-main-wrapper").style.display = "block";
  document.getElementById("cart-checkout-wrapper").style.display = "none";
  
  const btnBack = document.getElementById("btn-cart-back");
  btnBack.textContent = "Tiếp tục mua sắm";
  btnBack.setAttribute("onclick", "closeModal('cart-modal')");
  
  const btnNext = document.getElementById("btn-cart-next");
  btnNext.innerHTML = '<i class="fa-solid fa-circle-check"></i> Thanh toán';
}

function renderCartModal() {
  const wrapper = document.getElementById("cart-items-wrapper");
  const totalP = document.getElementById("cart-total-price");
  if (!wrapper) return;

  if (cart.length === 0) {
    wrapper.innerHTML = `
      <div style="text-align: center; padding: 30px; color: var(--text-muted);">
        <i class="fa-solid fa-cart-flatbed-empty" style="font-size: 40px; margin-bottom: 10px;"></i>
        <p>Giỏ hàng rỗng. Hãy chọn cho bé những món đồ chơi đáng yêu nhé!</p>
      </div>
    `;
    totalP.textContent = "0 VND";
    return;
  }

  wrapper.innerHTML = cart.map(item => `
    <div style="display: flex; align-items: center; justify-content: space-between; padding: 15px 0; border-bottom: 1px solid #f0f4f7;">
      <div style="display: flex; align-items: center; gap: 15px; width: 60%;">
        <img src="${item.product.image || 'https://images.unsplash.com/photo-1559251606-c623743a6d76?w=500'}" style="width: 50px; height: 50px; border-radius: 8px; object-fit: cover; border: 1px solid #e8eff2;" onerror="this.src='https://images.unsplash.com/photo-1559251606-c623743a6d76?w=500'">
        <div>
          <h5 style="font-size: 15px; font-weight: 700; margin-bottom: 2px;">${item.product.name}</h5>
          <span style="font-size: 13px; color: var(--primary); font-weight: 700;">${formatVND(item.product.price)}</span>
        </div>
      </div>
      <div style="display: flex; align-items: center; gap: 10px;">
        <button class="action-btn" onclick="updateQty('${item.product._id}', -1)" style="width: 28px; height: 28px; font-size: 12px; border-radius: 50%; border: 1px solid #e0ebf0; background: white; cursor: pointer;">-</button>
        <span style="font-weight: 700; font-size: 15px; width: 20px; text-align: center;">${item.quantity}</span>
        <button class="action-btn" onclick="updateQty('${item.product._id}', 1)" style="width: 28px; height: 28px; font-size: 12px; border-radius: 50%; border: 1px solid #e0ebf0; background: white; cursor: pointer;">+</button>
      </div>
      <div style="width: 20%; text-align: right;">
        <span style="font-weight: 700; color: var(--text);">${formatVND(item.product.price * item.quantity)}</span>
      </div>
      <button onclick="removeItem('${item.product._id}')" style="background: none; border: none; color: var(--danger); cursor: pointer; font-size: 16px; margin-left: 10px;"><i class="fa-regular fa-trash-can"></i></button>
    </div>
  `).join("");

  const totalSum = cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  totalP.textContent = formatVND(totalSum);
}

function updateQty(productId, change) {
  const index = cart.findIndex(item => item.product._id === productId);
  if (index === -1) return;

  cart[index].quantity += change;
  if (cart[index].quantity <= 0) {
    cart.splice(index, 1);
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  renderCartModal();
}

function removeItem(productId) {
  cart = cart.filter(item => item.product._id !== productId);
  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  renderCartModal();
}

async function checkout() {
  if (cart.length === 0) return;

  const user = localStorage.getItem("user");
  if (!user) {
    showToast("Vui lòng đăng nhập để thanh toán đơn hàng!", "error");
    closeModal("cart-modal");
    setTimeout(() => {
      window.location.href = "/login";
    }, 1500);
    return;
  }

  const checkoutWrapper = document.getElementById("cart-checkout-wrapper");
  if (checkoutWrapper && checkoutWrapper.style.display === "none") {
    // Chuyển sang bước nhập thông tin nhận hàng
    document.getElementById("cart-main-wrapper").style.display = "none";
    checkoutWrapper.style.display = "block";
    
    const btnBack = document.getElementById("btn-cart-back");
    btnBack.textContent = "Quay lại giỏ hàng";
    btnBack.setAttribute("onclick", "backToCart()");
    
    const btnNext = document.getElementById("btn-cart-next");
    btnNext.innerHTML = '<i class="fa-solid fa-truck-fast"></i> Xác nhận đặt hàng';
    return;
  }

  // Bước xác nhận đặt hàng và gửi lên server
  const fullName = document.getElementById("checkout-name").value.trim();
  const phone = document.getElementById("checkout-phone").value.trim();
  const address = document.getElementById("checkout-address").value.trim();

  if (!fullName || !phone || !address) {
    showToast("Vui lòng điền đầy đủ thông tin nhận hàng!", "error");
    return;
  }

  const items = cart.map(item => ({
    product: item.product._id,
    quantity: item.quantity
  }));

  const shippingInfo = { fullName, phone, address };

  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ items, shippingInfo })
    });

    const data = await res.json();

    if (res.ok) {
      showToast("Đặt hàng thành công! Cảm ơn bé đã mua sắm tại KidToyStore 🎉", "success");
      cart = [];
      localStorage.removeItem("cart");
      updateCartCount();
      
      // Xóa trắng form checkout
      document.getElementById("checkout-name").value = "";
      document.getElementById("checkout-phone").value = "";
      document.getElementById("checkout-address").value = "";
      
      closeModal("cart-modal");
    } else {
      showToast(data.message || "Đặt hàng thất bại!", "error");
    }
  } catch (error) {
    console.error("Lỗi khi thanh toán:", error);
    showToast("Lỗi hệ thống khi thanh toán!", "error");
  }
}

/* COMMON UTILS */
function formatVND(price) {
  return price.toLocaleString('vi-VN') + ' VND';
}

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add("active");
  }
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove("active");
  }
}

// Đóng modal khi click ra ngoài vùng modal content
window.onclick = function(event) {
  const detailModal = document.getElementById("detail-modal");
  const cartModal = document.getElementById("cart-modal");
  const productModal = document.getElementById("product-modal");
  
  if (event.target === detailModal) detailModal.classList.remove("active");
  if (event.target === cartModal) cartModal.classList.remove("active");
  if (event.target === productModal) productModal.classList.remove("active");
}

// Lọc danh mục bằng Card
function filterCategoryCard(category, cardElement) {
  const cards = document.querySelectorAll(".category-card-grid .cat-card");
  cards.forEach(card => card.classList.remove("active"));
  
  cardElement.classList.add("active");

  if (category === "all") {
    renderProducts(products);
  } else {
    const filtered = products.filter(p => p.category === category);
    renderProducts(filtered);
  }
}

// Carousel Banner Slider
let currentSlideIndex = 0;
let slideInterval = null;

function initCarousel() {
  console.log("Carousel: Initializing...");
  const slides = document.querySelectorAll(".carousel-slide");
  const dots = document.querySelectorAll(".carousel-dots .dot");
  if (slides.length === 0) {
    console.log("Carousel: No slides found!");
    return;
  }
  console.log("Carousel: Found " + slides.length + " slides.");

  function showSlide(index) {
    if (index >= slides.length) {
      currentSlideIndex = 0;
    } else if (index < 0) {
      currentSlideIndex = slides.length - 1;
    } else {
      currentSlideIndex = index;
    }

    slides.forEach((slide, i) => {
      if (i === currentSlideIndex) {
        slide.classList.add("active");
      } else {
        slide.classList.remove("active");
      }
    });

    dots.forEach((dot, i) => {
      if (i === currentSlideIndex) {
        dot.classList.add("active");
      } else {
        dot.classList.remove("active");
      }
    });
  }

  window.moveSlide = function(direction) {
    clearInterval(slideInterval);
    showSlide(currentSlideIndex + direction);
    startAutoSlide();
  };

  window.currentSlide = function(index) {
    clearInterval(slideInterval);
    showSlide(index);
    startAutoSlide();
  };

  function startAutoSlide() {
    clearInterval(slideInterval);
    slideInterval = setInterval(() => {
      showSlide(currentSlideIndex + 1);
    }, 4000); // Auto-slide every 4 seconds
  }

  startAutoSlide();
}


