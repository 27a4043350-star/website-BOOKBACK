(() => {
  const CURRENT_USER_KEY = "bookback-current-user";

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
    } catch {
      return null;
    }
  }

  function renderAccountHeader() {
    const topLeft = document.querySelector(".top-bar .top-left");

    if (!topLeft) return;

    const currentUser = getCurrentUser();

    // Chưa đăng nhập: giữ nguyên Đăng nhập | Đăng ký
    if (!currentUser || !currentUser.name) return;

    // Xác định đường dẫn gốc của website
    const script = document.querySelector(
      'script[src*="account-state.js"]'
    );

    if (!script) return;

    const rootUrl = new URL("../../", script.src);
    const accountUrl = new URL("pages/account.html", rootUrl);

    // Xóa nội dung đăng nhập/đăng ký cũ
    topLeft.replaceChildren();

    // Tạo liên kết tên tài khoản
    const accountLink = document.createElement("a");
    accountLink.href = accountUrl.href;
    accountLink.textContent = `Xin chào, ${currentUser.name}`;
    accountLink.className = "header-account-link";

    // Dấu phân cách
    const separator = document.createElement("span");
    separator.className = "sep";
    separator.textContent = "|";

    // Nút đăng xuất
    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.className = "header-logout";
    logoutButton.textContent = "Đăng xuất";

    logoutButton.addEventListener("click", () => {
      const confirmed = confirm("Bạn có chắc chắn muốn đăng xuất không?");

      if (!confirmed) return;

      localStorage.removeItem(CURRENT_USER_KEY);
      window.location.reload();
    });

    topLeft.append(accountLink, separator, logoutButton);
  }

  renderAccountHeader();

  // Cập nhật nếu trạng thái đăng nhập thay đổi ở tab khác
  window.addEventListener("storage", (event) => {
    if (event.key === CURRENT_USER_KEY) {
      renderAccountHeader();
    }
  });
})();