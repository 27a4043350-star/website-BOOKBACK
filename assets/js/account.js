
(() => {
  "use strict";

/* 1. CẤU HÌNH VÀ ĐỌC DỮ LIỆU*/ 

  const USERS_KEY = "bookback-users";
  const CURRENT_USER_KEY = "bookback-current-user";
  const ORDERS_KEY = "bookback-orders";

  function readStorage(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (error) {
      console.error(`Lỗi đọc dữ liệu ${key}:`, error);
      return fallback;
    }
  }

  function saveStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const users = readStorage(USERS_KEY, []);
  const currentUser = readStorage(CURRENT_USER_KEY, null);

  if (!currentUser || !Array.isArray(users)) {
    window.location.replace("login.html");
    return;
  }

  const user = users.find((item) =>
    (currentUser.id && item.id === currentUser.id) ||
    item.email === currentUser.email
  );

  if (!user) {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.replace("login.html");
    return;
  }


  /* 2. HIỂN THỊ THÔNG TIN TÀI KHOẢN */

  function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
      element.textContent = value;
    }
  }

  function renderProfile() {
    const name = user.name || "Người dùng";
    const email = user.email || "";

    setText("accountAvatar", name.trim().charAt(0).toUpperCase());
    setText("sidebarUserName", name);
    setText("sidebarUserEmail", email);
    setText("welcomeUserName", name);
    setText("accountTopGreeting", `Xin chào, ${name}`);

    setText("profileName", name);
    setText("profileEmail", email);
    setText("profilePhone", user.phone || "Chưa cập nhật");
    setText("profileAddress", user.address || "Chưa cập nhật");
  }

  renderProfile();

  
  /* 3. CHỈNH SỬA THÔNG TIN CÁ NHÂN */


  const editForm = document.getElementById("profileEditForm");
  const profileInformation = document.getElementById("profileInformation");

  const editName = document.getElementById("editName");
  const editPhone = document.getElementById("editPhone");
  const editAddress = document.getElementById("editAddress");

  function openEditForm() {
    if (!editForm || !profileInformation) return;

    editName.value = user.name || "";
    editPhone.value = user.phone || "";
    editAddress.value = user.address || "";

    profileInformation.hidden = true;
    editForm.hidden = false;

    editName.focus();
  }

  function closeEditForm() {
    if (!editForm || !profileInformation) return;

    editForm.hidden = true;
    profileInformation.hidden = false;
  }

  document.getElementById("editProfileBtn")
    ?.addEventListener("click", openEditForm);

  document.getElementById("profileEditInline")
    ?.addEventListener("click", openEditForm);

  document.getElementById("cancelEditBtn")
    ?.addEventListener("click", closeEditForm);

  // XỬ LÝ LƯU THÔNG TIN

  if (editForm) {
    editForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = editName.value.trim();
      const phone = editPhone.value.trim();
      const address = editAddress.value.trim();

      if (!name) {
        alert("Vui lòng nhập họ và tên.");
        editName.focus();
        return;
      }

      // Tạo bản dữ liệu mới, chưa thay đổi dữ liệu gốc
      const updatedUser = {
        ...user,
        name,
        phone,
        address
      };

      const updatedUsers = users.map((item) =>
        item === user ? updatedUser : item
      );

      const updatedCurrentUser = {
        ...currentUser,
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email
      };

      // Lưu dữ liệu
      try {
        saveStorage(USERS_KEY, updatedUsers);
        saveStorage(CURRENT_USER_KEY, updatedCurrentUser);
      } catch (error) {
        console.error("Lỗi lưu thông tin tài khoản:", error);

        // Khôi phục dữ liệu cũ nếu quá trình lưu thất bại
        try {
          saveStorage(USERS_KEY, users);
          saveStorage(CURRENT_USER_KEY, currentUser);
        } catch (rollbackError) {
          console.error("Lỗi khôi phục dữ liệu:", rollbackError);
        }

        alert("Không thể lưu thông tin. Vui lòng thử lại.");
        return;
      }

      // Chỉ cập nhật dữ liệu trong bộ nhớ sau khi lưu thành công
      Object.assign(user, updatedUser);

      // Cập nhật giao diện
      renderProfile();
      closeEditForm();

      alert("Cập nhật thông tin thành công!");
    });
  }
  // 4. HIỂN THỊ LỊCH SỬ ĐƠN HÀNG

  function formatMoney(amount) {
    return Number(amount || 0).toLocaleString("vi-VN") + "đ";
  }

  function formatDate(dateString) {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
      return "Không xác định";
    }

    return date.toLocaleDateString("vi-VN");
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  function renderOrders() {
    const tbody = document.getElementById("accountOrdersBody");

    if (!tbody) return;

    const allOrders = readStorage(ORDERS_KEY, []);

    if (!Array.isArray(allOrders)) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="orders-empty">
            Không thể tải dữ liệu đơn hàng.
          </td>
        </tr>
      `;
      return;
    }

    const userOrders = allOrders
      .filter((order) =>
        order.customer?.email?.trim().toLowerCase() ===
        user.email.trim().toLowerCase()
      )
      .sort((a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
      );

    if (userOrders.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="orders-empty">
            Bạn chưa có đơn hàng nào tại BOOKBACK.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = userOrders.map((order) => {
      const items = Array.isArray(order.items) ? order.items : [];

      const productCount = items.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
      );

      const productNames = items
        .map((item) => item.title)
        .filter(Boolean);

      const productText = productNames.length
        ? productNames.join(", ")
        : "Không có thông tin";

      const status = order.payment?.status || "Chưa cập nhật";

      return `
        <tr>
          <td>${escapeHTML(order.id || "Không rõ")}</td>
          <td>${formatDate(order.createdAt)}</td>
          <td class="order-products" title="${escapeHTML(productText)}">
            ${productCount} sản phẩm
          </td>
          <td>${formatMoney(order.summary?.total)}</td>
          <td>
            <span class="order-status">${escapeHTML(status)}</span>
          </td>
        </tr>
      `;
    }).join("");
  }

  renderOrders();

  // 5. ĐĂNG XUẤT

  function logout() {
    const confirmed = confirm(
      "Bạn có chắc chắn muốn đăng xuất không?"
    );

    if (!confirmed) return;

    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.replace("../index.html");
  }

  // Chỉ gắn sự kiện nếu nút thực sự tồn tại
  document.getElementById("topLogoutBtn")
    ?.addEventListener("click", logout);

  document.getElementById("sidebarLogoutBtn")
    ?.addEventListener("click", logout);

  // 6. TRẠNG THÁI MENU TÀI KHOẢN

  document.querySelectorAll(".account-menu-link[href^='#']")
    .forEach((link) => {
      link.addEventListener("click", () => {
        document.querySelectorAll(".account-menu-link")
          .forEach((item) => item.classList.remove("active"));

        link.classList.add("active");
      });
    });

})();
