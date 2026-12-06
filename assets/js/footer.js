(() => {
  const script = document.currentScript;
  const placeholder = document.querySelector("[data-site-footer]");

  if (!script || !placeholder) {
    console.error("Không tìm thấy vị trí chèn footer.");
    return;
  }

  const rootUrl = new URL("../../", script.src);
  const indexUrl = new URL("index.html", rootUrl);

  if (!document.getElementById("top") && !document.body.id) {
    document.body.id = "top";
  }

  const rewriteFooterLinks = (footer) => {
    footer.querySelectorAll("a[href]").forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || href.startsWith("#") || /^[a-z][a-z0-9+.-]*:/i.test(href)) {
        return;
      }
      link.href = new URL(href, indexUrl).href;
    });
  };

  const buildFallbackFooter = () => {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <footer class="site-footer">
        <div class="container footer-main">
          <div class="footer-col footer-brand">
            <a href="index.html" class="footer-logo"><span class="footer-logo-text">BOOKBACK</span></a>
            <p class="footer-slogan">Sách cũ – Quay trở lại với tri thức</p>
            <ul class="footer-contact">
              <li><span class="footer-icon" aria-hidden="true">📍</span><span>12 Chùa Bộc, Đống Đa, Hà Nội</span></li>
              <li><span class="footer-icon" aria-hidden="true">📞</span><a href="tel:0969990579">0969990579</a></li>
              <li><span class="footer-icon" aria-hidden="true">@</span><a href="mailto:27a4043350@hvnh.edu.vn">27a4043350@hvnh.edu.vn</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4 class="footer-title">Tiện ích</h4>
            <ul class="footer-links">
              <li><a href="pages/login.html">Đăng nhập</a></li>
              <li><a href="pages/register.html">Đăng ký</a></li>
              <li><a href="pages/cart.html">Giỏ hàng của bạn</a></li>
              <li><a href="pages/calculator.html">Công cụ tính giá sách</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4 class="footer-title">Menu</h4>
            <ul class="footer-links">
              <li><a href="index.html">Trang chủ</a></li>
              <li><a href="pages/about.html">Giới thiệu</a></li>
              <li><a href="pages/books.html">Danh mục sách</a></li>
              <li><a href="pages/contact.html">Liên hệ</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4 class="footer-title">Chính sách</h4>
            <ul class="footer-links">
              <li><a href="pages/Chinh-sach/chinh-sach-bao-mat.html">Chính sách bảo mật dữ liệu</a></li>
              <li><a href="pages/Chinh-sach/chinh-sach-thanh-toan.html">Chính sách bảo mật thanh toán</a></li>
              <li><a href="pages/Chinh-sach/chinh-sach-doi-tra.html">Chính sách đổi trả sản phẩm</a></li>
              <li><a href="pages/Chinh-sach/chinh-sach-giao-hang.html">Chính sách giao hàng</a></li>
            </ul>
          </div>
          <div class="footer-col">
            <h4 class="footer-title">Hướng dẫn</h4>
            <ul class="footer-links">
              <li><a href="pages/Huong-dan/huong-dan-mua-hang.html">Hướng dẫn mua hàng</a></li>
              <li><a href="pages/Huong-dan/huong-dan-thanh-toan.html">Hướng dẫn thanh toán</a></li>
              <li><a href="pages/Huong-dan/dieu-khoan-dich-vu.html">Điều khoản dịch vụ</a></li>
              <li><a href="pages/contact.html">Gửi yêu cầu hỗ trợ</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom"><div class="container footer-bottom-inner">
          <p>2026 <strong>BOOKBACK</strong> – Nhóm 7 TKWEB. Website mua bán sách cũ dành cho sinh viên Học viện Ngân hàng.</p>
        </div></div>
      </footer>`;

    const footer = wrapper.querySelector("footer.site-footer");
    rewriteFooterLinks(footer);
    return footer;
  };

  fetch(indexUrl)
    .then((response) => {
      if (!response.ok) throw new Error(`Không tải được index.html: ${response.status}`);
      return response.text();
    })
    .then((html) => {
      const indexDocument = new DOMParser().parseFromString(html, "text/html");
      const sourceFooter = indexDocument.querySelector("footer.site-footer");
      if (!sourceFooter) throw new Error("Không tìm thấy footer trong index.html.");

      const footer = document.importNode(sourceFooter, true);
      rewriteFooterLinks(footer);
      placeholder.replaceWith(footer);
    })
    .catch((error) => {
      console.error("Không thể tải footer từ index.html, dùng footer dự phòng.", error);
      placeholder.replaceWith(buildFallbackFooter());
    });
})();
