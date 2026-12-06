document.addEventListener("DOMContentLoaded", () => {
  const cartPanel = document.querySelector(".cart-panel");
  const summaryBox = document.querySelector(".summary-box");
  const cartHeader = cartPanel?.querySelector(".cart-header");
  const cartApi = window.BookbackCart;
  const books =
    typeof bookData !== "undefined" && Array.isArray(bookData) ? bookData : [];

  if (!cartPanel || !summaryBox || !cartApi) {
    return;
  }

  const summary = {
    subtotal: summaryBox.querySelector("[data-cart-subtotal]"),
    shipping: summaryBox.querySelector("[data-cart-shipping]"),
    discount: summaryBox.querySelector("[data-cart-discount]"),
    total: summaryBox.querySelector("[data-cart-total]"),
    checkout: summaryBox.querySelector(".primary-btn"),
    continueShopping: summaryBox.querySelector(".secondary-btn"),
  };

  function getOrCreateLoginModal() {
    let modal = document.getElementById("loginRequiredModal");
    if (modal) return modal;

    modal = document.createElement("div");
    modal.className = "login-modal-overlay";
    modal.id = "loginRequiredModal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "loginModalTitle");
    modal.setAttribute("aria-hidden", "true");

    modal.innerHTML = `
      <div class="login-modal">
        <button
          type="button"
          class="login-modal-close"
          data-login-modal-close
          aria-label="Đóng thông báo"
        >
          ×
        </button>

        <div class="login-modal-icon" aria-hidden="true">
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="9.5" cy="7.5" r="3.5" fill="currentColor" />
            <path
              d="M3.5 18.5C3.5 15.4624 6.18629 13 9.5 13C10.67 13 11.762 13.307 12.686 13.838C12.25 14.432 12 15.164 12 15.95V19H3.5V18.5Z"
              fill="currentColor"
            />
            <rect
              x="14"
              y="13.5"
              width="7"
              height="6"
              rx="1.5"
              fill="#C69B4B"
            />
            <path
              d="M15.5 13.5V12C15.5 10.8954 16.3954 10 17.5 10C18.6046 10 19.5 10.8954 19.5 12V13.5"
              stroke="#C69B4B"
              stroke-width="1.8"
              stroke-linecap="round"
            />
          </svg>
        </div>

        <h3 id="loginModalTitle">Yêu cầu đăng nhập</h3>
        <p>
          Bạn cần đăng nhập tài khoản BOOKBACK để tiến hành đặt hàng và nhận
          nhiều ưu đãi hấp dẫn.
        </p>

        <div class="login-modal-actions">
          <button
            type="button"
            class="login-modal-later"
            data-login-modal-close
          >
            Để sau
          </button>
          <a href="login.html" class="login-modal-submit">Đăng nhập ngay</a>
        </div>
      </div>
    `;

    document.body.append(modal);

    modal.querySelectorAll("[data-login-modal-close]").forEach((btn) => {
      btn.addEventListener("click", closeLoginModal);
    });

    modal.addEventListener("click", (event) => {
      if (event.target === modal) {
        closeLoginModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("open")) {
        closeLoginModal();
      }
    });

    return modal;
  }

  function isUserLoggedIn() {
    const topBar = document.querySelector(".top-bar");
    if (!topBar) return false;
    if (
      topBar.querySelector(
        ".header-account-link, .header-logout, [data-logout]",
      )
    ) {
      return true;
    }
    const loginLink = topBar.querySelector('a[href*="login.html"]');
    return Boolean(topBar.querySelector(".top-left")) && !loginLink;
  }

  function openLoginModal() {
    const loginModal = getOrCreateLoginModal();
    window.sessionStorage.setItem(
      "bookbackRedirectAfterLogin",
      "checkout.html",
    );
    loginModal.classList.add("open");
    loginModal.setAttribute("aria-hidden", "false");
  }

  function closeLoginModal() {
    const loginModal = document.getElementById("loginRequiredModal");
    if (!loginModal) return;
    loginModal.classList.remove("open");
    loginModal.setAttribute("aria-hidden", "true");
  }

  function render() {
    try {
      const items = cartApi.read();

      cartPanel.replaceChildren();
      if (items.length && cartHeader) {
        cartPanel.append(cartHeader);
      }

      items.forEach((item) => {
        const matchedBook = books.find((book) => book.id === item.id);
        const bookTitle = matchedBook?.title || item.title || "Sách BOOKBACK";

        const row = document.createElement("div");
        row.className = "cart-item";
        row.dataset.itemId = item.id;

        const thumb = document.createElement("div");
        thumb.className = "book-thumb";
        if (item.image) {
          const image = document.createElement("img");
          image.src = item.image;
          image.alt = bookTitle;
          thumb.append(image);
        } else {
          thumb.textContent = item.thumb || "BOOKBACK";
        }

        const info = document.createElement("div");
        info.className = "book-info";
        const title = document.createElement("h3");
        title.textContent = bookTitle;
        const description = document.createElement("p");
        description.textContent = item.description || "";
        info.append(title, description);

        const price = document.createElement("div");
        price.className = "unit-price";
        price.textContent = cartApi.formatMoney(item.price);

        const quantity = document.createElement("div");
        quantity.className = "qty-box";

        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.dataset.action = "decrease";
        decrease.setAttribute("aria-label", `Giảm số lượng ${bookTitle}`);
        decrease.textContent = "−";

        const amount = document.createElement("span");
        amount.textContent = item.quantity;

        const increase = document.createElement("button");
        increase.type = "button";
        increase.dataset.action = "increase";
        increase.setAttribute("aria-label", `Tăng số lượng ${bookTitle}`);
        increase.textContent = "+";
        increase.disabled = item.quantity >= item.stock;

        quantity.append(decrease, amount, increase);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "remove-btn";
        remove.dataset.action = "remove";
        remove.setAttribute("aria-label", `Xóa ${bookTitle} khỏi giỏ hàng`);
        remove.textContent = "Xóa";

        row.append(thumb, info, price, quantity, remove);
        cartPanel.append(row);
      });

      if (!items.length) {
        const emptyState = document.createElement("div");
        emptyState.className = "cart-empty-state";

        const icon = document.createElement("span");
        icon.className = "cart-empty-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = "🛒";

        const title = document.createElement("h3");
        title.textContent = "Giỏ hàng đang trống";

        const message = document.createElement("p");
        message.textContent = "Hãy thêm sách vào giỏ để tiếp tục mua sắm.";

        const shopLink = document.createElement("a");
        shopLink.href = "books.html";
        shopLink.className = "primary-btn";
        shopLink.textContent = "Mua sắm ngay";

        emptyState.append(icon, title, message, shopLink);
        cartPanel.append(emptyState);
      }

      const itemCount = items.reduce((total, item) => total + item.quantity, 0);
      document.querySelectorAll("[data-cart-item-count]").forEach((element) => {
        element.textContent = itemCount;
      });

      const { subtotal, shipping, discount, total } =
        cartApi.calculateSummary(items);

      summary.subtotal.textContent = cartApi.formatMoney(subtotal);
      summary.shipping.textContent = cartApi.formatMoney(shipping);
      summary.discount.textContent = discount
        ? `-${cartApi.formatMoney(discount)}`
        : cartApi.formatMoney(0);
      summary.total.textContent = cartApi.formatMoney(total);

      const isEmpty = !items.length;
      summary.checkout?.setAttribute("aria-disabled", String(isEmpty));
      summary.checkout?.classList.toggle("is-disabled", isEmpty);
      if (isEmpty) {
        summary.checkout?.setAttribute("tabindex", "-1");
      } else {
        summary.checkout?.removeAttribute("tabindex");
      }

      cartApi.updateCount(items);
    } catch (error) {
      cartApi.showError(cartPanel, error);
    }
  }

  cartPanel.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    try {
      const items = cartApi.read();
      const row = button.closest("[data-item-id]");
      const item = items.find((entry) => entry.id === row?.dataset.itemId);
      if (!item) {
        return;
      }

      const action = button.dataset.action;
      if (action === "increase") {
        item.quantity = Math.min(item.stock, item.quantity + 1);
        cartApi.write(items);
      } else if (action === "decrease") {
        if (item.quantity === 1) {
          cartApi.write(items.filter((entry) => entry.id !== item.id));
        } else {
          item.quantity -= 1;
          cartApi.write(items);
        }
      } else if (action === "remove") {
        cartApi.write(items.filter((entry) => entry.id !== item.id));
      }
    } catch (error) {
      cartApi.showError(cartPanel, error);
    }
  });

  summary.checkout?.addEventListener("click", (event) => {
    if (summary.checkout.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
      return;
    }

    if (!isUserLoggedIn()) {
      event.preventDefault();
      openLoginModal();
    }
  });

  summary.continueShopping?.addEventListener("click", () => {
    window.location.href = "books.html";
  });

  window.addEventListener("bookback:cart-changed", render);
  render();
});
