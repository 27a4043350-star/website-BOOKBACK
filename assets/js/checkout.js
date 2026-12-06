document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("#checkout-form");
  const orderList = document.querySelector(".order-list");
  const summaryPanel = document.querySelector(".summary-panel");
  const button = summaryPanel?.querySelector(".checkout-btn");
  const status = document.querySelector("[data-checkout-status]");
  const transferPanel = form?.querySelector("[data-bank-transfer]");
  const cartApi = window.BookbackCart;
  const books =
    typeof bookData !== "undefined" && Array.isArray(bookData) ? bookData : [];

  function getBookTitle(item) {
    const matchedBook = books.find((book) => book.id === item.id);
    if (matchedBook?.title) return matchedBook.title;
    if (item.title && item.title !== item.id) return item.title;
    if (item.name && item.name !== item.id) return item.name;
    return item.title || item.id || "Sách BOOKBACK";
  }

  const voucherInput = summaryPanel?.querySelector("#voucher-code-input");
  const applyVoucherBtn = summaryPanel?.querySelector("#apply-voucher-btn");
  const voucherMsg = summaryPanel?.querySelector("[data-voucher-msg]");
  const voucherBadge = summaryPanel?.querySelector("[data-voucher-badge]");
  const voucherListEl = summaryPanel?.querySelector("[data-voucher-list]");

  const orderId = `BB-${Date.now().toString(36).toUpperCase()}`;
  let orderSubmitted = false;

  // Danh sách toàn bộ mã đồng bộ với trang Khuyến mãi (3 mã đang diễn ra, 2 mã đã kết thúc)
  const PROMOTION_VOUCHERS = [
    {
      code: "LANDAU15",
      title: "Ghé Thăm Lần Đầu - Giảm 15%",
      desc: "Giảm 15% tổng đơn giáo trình đầu tiên",
      type: "percent",
      value: 15,
      maxDiscount: null,
      minOrder: 0,
      status: "active",
    },
    {
      code: "TRIAN2011",
      title: "Tri Ân Nhà Giáo 20/11 - Giảm 20%",
      desc: "Giảm 20% (tối đa 30.000đ) cho đơn từ 100.000đ",
      type: "percent",
      value: 20,
      maxDiscount: 30000,
      minOrder: 100000,
      status: "active",
    },
    {
      code: "FLASHSALE20",
      title: "Flash Sale Giờ Vàng - Giảm 20K",
      desc: "Giảm trực tiếp 20.000đ cho đơn từ 120.000đ",
      type: "fixed",
      value: 20000,
      minOrder: 120000,
      status: "active",
    },
    {
      code: "TANSINHVIEN25",
      title: "Chào Tân Sinh Viên - Giảm 25%",
      desc: "Giảm 25% trọn bộ sách đại cương (01/09 - 30/09)",
      type: "percent",
      value: 25,
      minOrder: 0,
      status: "expired",
    },
    {
      code: "ONTHI15K",
      title: "Tuần Lễ Vàng Ôn Thi - Giảm 15K",
      desc: "Giảm ngay 15.000đ khi mua combo ôn thi (01/06 - 15/06)",
      type: "fixed",
      value: 15000,
      minOrder: 0,
      status: "expired",
    },
  ];

  // Tự động nhận diện các mã còn đang hoạt động
  const AVAILABLE_VOUCHERS = PROMOTION_VOUCHERS.filter(
    (voucher) => voucher.status === "active",
  );

  if (voucherInput) {
    voucherInput.placeholder = "Nhập mã (VD: LANDAU15)";
  }

  // Chỉ lưu duy nhất 1 voucher đang áp dụng
  let appliedVoucher = null;

  if (!form || !orderList || !summaryPanel || !button || !status || !cartApi) {
    return;
  }

  const summary = {
    subtotal: summaryPanel.querySelector("[data-cart-subtotal]"),
    shipping: summaryPanel.querySelector("[data-cart-shipping]"),
    discount: summaryPanel.querySelector("[data-cart-discount]"),
    total: summaryPanel.querySelector("[data-cart-total]"),
  };

  function setVoucherFeedback(text = "", type = "") {
    if (!voucherMsg) return;
    voucherMsg.textContent = text;
    voucherMsg.className = "voucher-msg";
    if (type === "success") voucherMsg.classList.add("is-success");
    if (type === "error") voucherMsg.classList.add("is-error");
  }

  function updateVoucherBadge() {
    if (!voucherBadge) return;
    if (appliedVoucher) {
      voucherBadge.textContent = `Đang dùng: ${appliedVoucher.code}`;
      voucherBadge.hidden = false;
    } else {
      voucherBadge.textContent = "";
      voucherBadge.hidden = true;
    }
  }

  function calculateVoucherDiscount(subtotal, shipping) {
    if (!appliedVoucher || subtotal <= 0) return 0;
    if (subtotal < appliedVoucher.minOrder) return 0;

    let voucherDiscount = 0;
    if (appliedVoucher.type === "fixed") {
      voucherDiscount = appliedVoucher.value;
    } else if (appliedVoucher.type === "percent") {
      voucherDiscount = Math.round((subtotal * appliedVoucher.value) / 100);
      if (appliedVoucher.maxDiscount) {
        voucherDiscount = Math.min(voucherDiscount, appliedVoucher.maxDiscount);
      }
    } else if (appliedVoucher.type === "shipping") {
      voucherDiscount = Math.min(shipping, appliedVoucher.value);
    }

    return Math.max(0, voucherDiscount);
  }

  function getOrderFinancials(items) {
    const base = cartApi.calculateSummary(items);
    const subtotal = Number(base.subtotal) || 0;
    const shipping = Number(base.shipping) || 0;
    const baseDiscount = Number(base.discount) || 0;

    if (
      appliedVoucher &&
      (subtotal <= 0 || subtotal < appliedVoucher.minOrder)
    ) {
      const removedCode = appliedVoucher.code;
      const minOrderText = cartApi.formatMoney(appliedVoucher.minOrder);
      appliedVoucher = null;
      if (voucherInput) voucherInput.value = "";
      updateVoucherBadge();
      if (subtotal > 0) {
        setVoucherFeedback(
          `Đã gỡ mã ${removedCode} vì đơn chưa đạt tối thiểu ${minOrderText}.`,
          "error",
        );
      } else {
        setVoucherFeedback("");
      }
    }

    const voucherDiscount = calculateVoucherDiscount(subtotal, shipping);
    const totalDiscount = Math.min(
      subtotal + shipping,
      baseDiscount + voucherDiscount,
    );
    const finalTotal = Math.max(0, subtotal + shipping - totalDiscount);

    return {
      subtotal,
      shipping,
      discount: totalDiscount,
      voucherDiscount,
      total: finalTotal,
    };
  }

  function renderVouchers() {
    if (!voucherListEl) return;
    voucherListEl.replaceChildren();

    AVAILABLE_VOUCHERS.forEach((voucher) => {
      const isSelected = appliedVoucher?.code === voucher.code;

      const card = document.createElement("div");
      card.className = `voucher-card${isSelected ? " is-active" : ""}`;

      const info = document.createElement("div");
      info.className = "voucher-card-info";

      const title = document.createElement("div");
      title.className = "voucher-card-title";
      title.textContent = voucher.title;

      const desc = document.createElement("div");
      desc.className = "voucher-card-desc";
      desc.textContent = voucher.desc;

      const codeTag = document.createElement("span");
      codeTag.className = "voucher-card-code";
      codeTag.textContent = `Mã: ${voucher.code}`;

      info.append(title, desc, codeTag);

      const selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = "voucher-select-btn";
      selectBtn.textContent = isSelected ? "Bỏ chọn" : "Dùng ngay";
      selectBtn.disabled = orderSubmitted;

      selectBtn.addEventListener("click", () => {
        if (orderSubmitted) return;
        if (isSelected) {
          appliedVoucher = null;
          if (voucherInput) voucherInput.value = "";
          updateVoucherBadge();
          setVoucherFeedback(`Đã bỏ chọn mã ${voucher.code}.`);
          render();
        } else {
          applyVoucherCode(voucher.code);
        }
      });

      card.append(info, selectBtn);
      voucherListEl.append(card);
    });
  }

  function applyVoucherCode(rawCode) {
    if (orderSubmitted) return;
    const code = (rawCode || "").trim().toUpperCase();

    if (!code) {
      setVoucherFeedback("Vui lòng nhập hoặc chọn một mã giảm giá.", "error");
      return;
    }

    const items = cartApi.read();
    const { subtotal } = cartApi.calculateSummary(items);

    if (!items.length || (Number(subtotal) || 0) <= 0) {
      setVoucherFeedback("Giỏ hàng đang trống, chưa thể áp dụng mã.", "error");
      return;
    }

    const matchedVoucher = PROMOTION_VOUCHERS.find((v) => v.code === code);
    if (!matchedVoucher) {
      setVoucherFeedback(`Mã "${code}" không hợp lệ.`, "error");
      return;
    }

    if (matchedVoucher.status !== "active") {
      setVoucherFeedback(`Mã "${code}" đã hết hạn sử dụng.`, "error");
      return;
    }

    if (subtotal < matchedVoucher.minOrder) {
      setVoucherFeedback(
        `Mã ${matchedVoucher.code} chỉ áp dụng cho đơn từ ${cartApi.formatMoney(matchedVoucher.minOrder)}.`,
        "error",
      );
      return;
    }

    appliedVoucher = matchedVoucher;
    if (voucherInput) voucherInput.value = matchedVoucher.code;
    updateVoucherBadge();
    setVoucherFeedback(
      `Áp dụng thành công mã ${matchedVoucher.code}!`,
      "success",
    );
    render();
  }

  applyVoucherBtn?.addEventListener("click", () => {
    applyVoucherCode(voucherInput?.value);
  });

  voucherInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      applyVoucherCode(voucherInput.value);
    }
  });

  function validateTrimmedFields() {
    const requiredSelectors = [
      "#name",
      "#district",
      "#address",
      "[data-gmail-local]",
    ];
    for (const selector of requiredSelectors) {
      const input = form.querySelector(selector);
      if (!input) continue;

      if (!input.value.trim()) {
        input.setCustomValidity(
          "Vui lòng nhập thông tin hợp lệ (không chỉ gồm khoảng trắng).",
        );
        input.addEventListener("input", () => input.setCustomValidity(""), {
          once: true,
        });
        return false;
      }
      input.setCustomValidity("");
    }
    return true;
  }

  function showResult({ title, message, showMeta, id = "", totalText = "" }) {
    const titleEl = status.querySelector("[data-order-result-title]");
    const messageEl = status.querySelector("[data-order-result-message]");
    const idEl = status.querySelector("[data-order-result-id]");
    const totalEl = status.querySelector("[data-order-result-total]");

    if (titleEl) titleEl.textContent = title;
    if (messageEl) messageEl.textContent = message;

    if (idEl) {
      idEl.textContent = id;
      idEl.parentElement.hidden = !showMeta;
    }
    if (totalEl) {
      totalEl.textContent = totalText;
      totalEl.parentElement.hidden = !showMeta;
    }

    status.hidden = false;
    status.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function render() {
    if (orderSubmitted) {
      return;
    }

    try {
      const items = cartApi.read();
      orderList.replaceChildren();

      items.forEach((item) => {
        const bookTitle = getBookTitle(item);
        const row = document.createElement("div");
        row.className = "order-item";

        if (item.image) {
          const image = document.createElement("img");
          image.className = "order-item-image";
          image.src = item.image;
          image.alt = bookTitle;
          row.append(image);
        }

        const details = document.createElement("div");
        const title = document.createElement("div");
        title.className = "item-name";
        title.textContent = bookTitle;

        const quantity = document.createElement("div");
        quantity.className = "item-meta";
        quantity.textContent = `Số lượng: ${item.quantity}`;
        details.append(title, quantity);

        const price = document.createElement("strong");
        price.textContent = cartApi.formatMoney(item.price * item.quantity);

        row.append(details, price);
        orderList.append(row);
      });

      if (!items.length) {
        const emptyState = document.createElement("div");
        emptyState.className = "checkout-empty-state";

        const message = document.createElement("p");
        message.className = "cart-empty";
        message.textContent = "Giỏ hàng đang trống.";

        const cartLink = document.createElement("a");
        cartLink.href = "cart.html";
        cartLink.textContent = "Quay lại giỏ hàng";

        emptyState.append(message, cartLink);
        orderList.append(emptyState);
      }

      const itemCount = items.reduce((total, item) => total + item.quantity, 0);
      const { subtotal, shipping, discount, total } = getOrderFinancials(items);
      const formattedTotal = cartApi.formatMoney(total);

      summaryPanel.querySelector("[data-order-count]").textContent = itemCount;
      summary.subtotal.textContent = cartApi.formatMoney(subtotal);
      summary.shipping.textContent = cartApi.formatMoney(shipping);
      summary.discount.textContent = discount
        ? `-${cartApi.formatMoney(discount)}`
        : cartApi.formatMoney(0);
      summary.total.textContent = formattedTotal;

      const transferAmountEl = form.querySelector("[data-transfer-amount]");
      const transferRefEl = form.querySelector("[data-transfer-reference]");
      if (transferAmountEl) transferAmountEl.textContent = formattedTotal;
      if (transferRefEl) transferRefEl.textContent = orderId;

      button.disabled = !items.length;
      if (voucherInput) voucherInput.disabled = !items.length;
      if (applyVoucherBtn) applyVoucherBtn.disabled = !items.length;

      renderVouchers();
      cartApi.updateCount(items);
    } catch (error) {
      cartApi.showError(orderList, error);
      button.disabled = true;
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (orderSubmitted) {
      return;
    }

    render();
    if (!validateTrimmedFields() || !form.reportValidity() || button.disabled) {
      return;
    }

    let orderSaved = false;
    let savedTotal = 0;

    try {
      const items = cartApi.read();
      if (!items.length) {
        button.disabled = true;
        return;
      }

      const { subtotal, shipping, discount, voucherDiscount, total } =
        getOrderFinancials(items);
      savedTotal = total;

      const formData = new FormData(form);
      const paymentMethod = formData.get("payment") || "cod";
      const localEmail = (
        form.querySelector("[data-gmail-local]")?.value || ""
      ).trim();
      const email =
        (formData.get("email") || "").trim() || `${localEmail}@gmail.com`;

      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customer: {
          name: (formData.get("name") || "").trim(),
          phone: (formData.get("phone") || "").trim(),
          email,
          city: formData.get("city") || "",
          district: (formData.get("district") || "").trim(),
          address: (formData.get("address") || "").trim(),
          note: (formData.get("orderNote") || "").trim(),
        },
        items: items.map((item) => ({
          id: item.id,
          title: getBookTitle(item),
          price: item.price,
          quantity: item.quantity,
        })),
        shipping: {
          method: formData.get("shipping") || "standard",
          fee: shipping,
        },
        voucher: appliedVoucher
          ? {
              code: appliedVoucher.code,
              title: appliedVoucher.title,
              discountAmount: voucherDiscount,
            }
          : null,
        summary: {
          subtotal,
          shipping,
          discount,
          total,
        },
        payment: {
          method: paymentMethod,
          status:
            paymentMethod === "bank-transfer"
              ? "Chờ xác nhận chuyển khoản"
              : "Chờ xác nhận đơn hàng",
        },
      };

      const savedOrders = window.localStorage.getItem("bookback-orders");
      const orders = savedOrders === null ? [] : JSON.parse(savedOrders);
      if (!Array.isArray(orders)) {
        throw new Error("Danh sách đơn hàng đã lưu không hợp lệ.");
      }

      orders.push(order);
      window.localStorage.setItem("bookback-orders", JSON.stringify(orders));
      orderSaved = true;
      orderSubmitted = true;

      cartApi.write([]);
      cartApi.updateCount([]);

      form.querySelectorAll("input, select, textarea").forEach((el) => {
        el.disabled = true;
      });
      summaryPanel
        .querySelectorAll(".voucher-box input, .voucher-box button")
        .forEach((el) => {
          el.disabled = true;
        });

      button.disabled = true;
      button.textContent = "Đã đặt hàng";
      showResult({
        title:
          paymentMethod === "bank-transfer"
            ? "Đơn hàng đã được lưu — chờ xác nhận chuyển khoản"
            : "Đơn hàng đã được lưu trên thiết bị này",
        message:
          "Đơn hàng chỉ được lưu trong trình duyệt này, chưa gửi đến cửa hàng. Không có xác nhận thanh toán tự động.",
        showMeta: true,
        id: orderId,
        totalText: cartApi.formatMoney(total),
      });
    } catch (error) {
      console.error(error);
      orderSubmitted = orderSaved;
      button.disabled = orderSaved;
      showResult({
        title: orderSaved ? "Đơn hàng đã được lưu" : "Không thể lưu đơn hàng",
        message: orderSaved
          ? "Đơn hàng đã lưu trên trình duyệt, nhưng không thể xóa giỏ hàng."
          : "Giỏ hàng vẫn được giữ lại. Hãy thử lại hoặc tải lại trang.",
        showMeta: orderSaved,
        id: orderId,
        totalText: cartApi.formatMoney(savedTotal),
      });
    }
  });

  const phoneInput = form.querySelector("#phone");
  phoneInput?.addEventListener("input", () => {
    phoneInput.value = phoneInput.value
      .replace(/^\+84/, "0")
      .replace(/\D/g, "")
      .slice(0, 10);
  });

  form.querySelectorAll('input[name="payment"]').forEach((input) => {
    const option = input.closest(".payment-option");
    option?.classList.toggle("is-selected", input.checked);
    input.addEventListener("change", () => {
      if (transferPanel) {
        transferPanel.hidden = input.value !== "bank-transfer";
      }
      form.querySelectorAll(".payment-option").forEach((paymentOption) => {
        const radio = paymentOption.querySelector('input[name="payment"]');
        paymentOption.classList.toggle("is-selected", Boolean(radio?.checked));
      });
    });
  });

  const selectedPayment = form.querySelector('input[name="payment"]:checked');
  if (transferPanel) {
    transferPanel.hidden =
      !selectedPayment || selectedPayment.value !== "bank-transfer";
  }

  window.addEventListener("bookback:cart-changed", render);
  render();

  const statusBox = document.querySelector("[data-checkout-status]");
  const orderModal = document.getElementById("orderSuccessModal");
  const modalCode = document.getElementById("modalOrderCode");
  const modalTotal = document.getElementById("modalOrderTotal");
  const continueBtn = document.getElementById("continueShoppingBtn");

  if (statusBox && orderModal) {
    const observer = new MutationObserver(() => {
      if (!statusBox.hidden) {
        const realCode = statusBox.querySelector("[data-order-result-id]");
        const realTotal = statusBox.querySelector("[data-order-result-total]");
        if (realCode && modalCode) {
          modalCode.textContent = realCode.textContent.trim();
        }
        if (realTotal && modalTotal) {
          modalTotal.textContent = realTotal.textContent.trim();
        }
        statusBox.hidden = true;
        orderModal.classList.add("show");
      }
    });

    observer.observe(statusBox, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
  }

  if (continueBtn) {
    continueBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.location.href = "../index.html";
    });
  }
});
