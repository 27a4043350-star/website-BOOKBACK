document.addEventListener("DOMContentLoaded", function () {
  const backdrop = document.getElementById("popupBackdrop");
  const closeBtn = document.getElementById("closePopupBtn");
  if (!backdrop || !closeBtn) return;

  // Kiểm tra xem đang chạy ở trang riêng pop-up1.html hay đang nhúng trực tiếp trong index.html
  const isStandalonePopup = window.location.pathname
    .replace(/\\/g, "/")
    .includes("pop-up1.html");

  function closePromoPopup() {
    if (isStandalonePopup) {
      // Nếu đang ở pages/pop-up1.html -> chuyển thẳng về trang chủ index.html
      window.location.href = "../index.html";
      return;
    }
    // Nếu đang ở sẵn index.html -> chỉ ẩn lớp phủ pop-up đi
    backdrop.classList.add("is-hidden");
  }

  // Đóng pop-up khi bấm nút X, vùng nền tối hoặc nhấn Esc
  closeBtn.addEventListener("click", closePromoPopup);
  backdrop.addEventListener("click", function (e) {
    if (e.target === backdrop) closePromoPopup();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !backdrop.classList.contains("is-hidden")) {
      closePromoPopup();
    }
  });

  // Hàm sao chép hoạt động cả trên Live Server lẫn mở file trực tiếp
  function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      const tempInput = document.createElement("textarea");
      tempInput.value = text;
      tempInput.style.position = "fixed";
      tempInput.style.opacity = "0";
      document.body.appendChild(tempInput);
      tempInput.select();
      try {
        document.execCommand("copy");
        resolve();
      } catch (err) {
        reject(err);
      } finally {
        document.body.removeChild(tempInput);
      }
    });
  }

  // Bấm vào mã giảm giá để sao chép
  const codeBadges = backdrop.querySelectorAll(".deal-code");
  codeBadges.forEach(function (badge) {
    badge.style.cursor = "pointer";
    badge.title = "Bấm để sao chép mã";
    badge.addEventListener("click", function (e) {
      e.stopPropagation();
      const code =
        badge.getAttribute("data-code") ||
        badge.textContent.replace("Mã:", "").trim();
      if (!code) return;

      copyToClipboard(code).then(function () {
        const originalText = badge.textContent;
        badge.textContent = "Đã chép: " + code + " ✓";
        setTimeout(function () {
          badge.textContent = originalText;
        }, 1500);
      });
    });
  });
});
