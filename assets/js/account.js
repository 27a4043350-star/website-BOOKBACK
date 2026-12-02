(() => {
  const USERS_KEY = "bookback-users";
  const CURRENT_USER_KEY = "bookback-current-user";
  const ORDERS_KEY = "bookback-orders";

  function readStorage(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  }

  const users = readStorage(USERS_KEY, []);
  const currentUser = readStorage(CURRENT_USER_KEY, null);

  // Chưa đăng nhập thì quay về trang đăng nhập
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

  // Cập nhật dữ liệu người dùng
  function renderProfile() {
    const name = user.name || "Người dùng";
    const email = user.email || "";

    document.getElementById("accountAvatar").textContent =
      name.trim().charAt(0).toUpperCase();

    document.getElementById("sidebarUserName").textContent = name;
    document.getElementById("sidebarUserEmail").textContent = email;
    document.getElementById("welcomeUserName").textContent = name;
    document.getElementById("accountTopGreeting").textContent =
      `Xin chào, ${name}`;

    document.getElementById("profileName").textContent = name;
    document.getElementById("profileEmail").textContent = email;
    document.getElementById("profilePhone").textContent =
      user.phone || "Chưa cập nhật";
    document.getElementById("profileAddress").textContent =
      user.address || "Chưa cập nhật";
  }

  renderProfile();

  // CHỈNH SỬA HỒ SƠ
  const editForm = document.getElementById("profileEditForm");
  const profileInformation = document.getElementById("profileInformation");

  const editName = document.getElementById("editName");
  const editPhone = document.getElementById("editPhone");
  const editAddress = document.getElementById("editAddress");

  function openEditForm() {
    editName.value = user.name || "";
    editPhone.value = user.phone || "";
    editAddress.value = user.address || "";

    profileInformation.hidden = true;
    editForm.hidden = false;
    editName.focus();
  }

  function closeEditForm() {
    editForm.hidden = true;
    profileInformation.hidden = false;
  }

  document.getElementById("editProfileBtn")
    .addEventListener("click", openEditForm);

  document.getElementById("profileEditInline")
    .addEventListener("click", openEditForm);

  document.getElementById("cancelEditBtn")
    .addEventListener("click", closeEditForm);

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

    user.name = name;
    user.phone = phone;
    user.address = address;

    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));

      const updatedCurrentUser = {
        id: user.id,
        name: user.name,
        email: user.email
      };

      localStorage.setItem(
        CURRENT_USER_KEY,
        JSON.stringify(updatedCurrentUser)
      );

      renderProfile();
      closeEditForm();

      alert("Cập nhật thông tin thành công!");
    } catch {
      alert("Không thể lưu thông tin. Vui lòng thử lại.");
    }
  });

  // HIỂN THỊ LỊCH SỬ ĐƠN HÀNG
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

  function renderOrders() {
    const tbody = document.getElementById("accountOrdersBody");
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

    // Chỉ lấy đơn hàng của tài khoản đang đăng nhập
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

  // Tránh đưa dữ liệu người dùng trực tiếp vào HTML
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  }

  renderOrders();

  // ĐĂNG XUẤT
  function logout() {
    const confirmed = confirm("Bạn có chắc chắn muốn đăng xuất không?");

    if (!confirmed) return;

    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.replace("../index.html");
  }

  document.getElementById("topLogoutBtn")
    .addEventListener("click", logout);

  document.getElementById("sidebarLogoutBtn")
    .addEventListener("click", logout);

  // ĐỔI TRẠNG THÁI MENU KHI CHỌN MỤC
  document.querySelectorAll(".account-menu-link[href^='#']")
    .forEach((link) => {
      link.addEventListener("click", () => {
        document.querySelectorAll(".account-menu-link")
          .forEach((item) => item.classList.remove("active"));

        link.classList.add("active");
      });
    });
})();