(() => {
  const USERS_KEY = "bookback-users";
  const CURRENT_USER_KEY = "bookback-current-user";

  const loginForm = document.getElementById("loginForm");
  const registerForm = document.getElementById("registerForm");

  function getUsers() {
    try {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
      return Array.isArray(users) ? users : [];
    } catch {
      return [];
    }
  }

  function showMessage(message, type = "error") {
    let messageBox = document.getElementById("authMessage");

    if (!messageBox) {
      messageBox = document.createElement("p");
      messageBox.id = "authMessage";
      messageBox.className = "auth-message";
      messageBox.setAttribute("role", "status");

      const form = loginForm || registerForm;
      form?.prepend(messageBox);
    }

    messageBox.textContent = message;
    messageBox.className = `auth-message ${type}`;
  }

  // KIỂM TRA ĐĂNG KÝ
  registerForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;

    if (!name) {
      showMessage("Vui lòng nhập họ và tên.");
      return;
    }

    if (!emailRegex.test(email)) {
      showMessage("Email không đúng định dạng.");
      return;
    }

    if (!passwordRegex.test(password)) {
      showMessage("Mật khẩu cần ít nhất 8 ký tự, gồm chữ hoa và chữ số.");
      return;
    }

    if (password !== confirmPassword) {
      showMessage("Mật khẩu xác nhận không khớp.");
      return;
    }

    const users = getUsers();

    if (users.some((user) => user.email === email)) {
      showMessage("Email này đã được đăng ký. Vui lòng sử dụng email khác.");
      return;
    }

    users.push({
      id: `BB-${Date.now()}`,
      name,
      email,
      password,
      phone: "",
      address: "",
      createdAt: new Date().toISOString()
    });

    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
      alert("Đăng ký tài khoản thành công! Vui lòng đăng nhập.");
      window.location.href = "login.html?registered=1";
    } catch {
      showMessage("Không thể lưu tài khoản. Vui lòng kiểm tra bộ nhớ trình duyệt.");
    }
  });

  // KIỂM TRA ĐĂNG NHẬP
  loginForm?.addEventListener("submit", (event) => {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
      showMessage("Vui lòng nhập đầy đủ email và mật khẩu.");
      return;
    }

    const users = getUsers();
    const user = users.find((item) => item.email === email);

    if (!user) {
      showMessage("Email này chưa được đăng ký tài khoản.");
      return;
    }

    if (user.password !== password) {
      showMessage("Mật khẩu không chính xác. Vui lòng thử lại.");
      return;
    }

    const currentUser = {
      id: user.id,
      name: user.name,
      email: user.email
    };

    try {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
      window.location.href = "account.html";
    } catch {
      showMessage("Không thể lưu trạng thái đăng nhập. Vui lòng thử lại.");
    }
  });

  // THÔNG BÁO SAU KHI ĐĂNG KÝ
  if (loginForm && new URLSearchParams(window.location.search).get("registered") === "1") {
    showMessage("Đăng ký thành công! Hãy đăng nhập bằng tài khoản vừa tạo.", "success");
  }
})();