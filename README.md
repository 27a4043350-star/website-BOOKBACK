# 📚 BOOKBACK

**Website mua bán sách cũ dành cho sinh viên**

> Bài tập lớn cuối kỳ – Môn **Thiết kế Web** (mã lớp học phần 261IS19A02) – Học viện Ngân hàng

🔗 **Website:** `https://<điền-link-sau-khi-deploy>`

📦 **Repository:** `https://github.com/27a4043350-star/website-BOOKBACK`

---

## 1. Giới thiệu

**BOOKBACK** là website mua bán sách cũ dành cho sinh viên, được xây dựng nhằm hỗ trợ người dùng tìm kiếm, tham khảo và lựa chọn những cuốn sách phù hợp với nhu cầu học tập. Website hướng đến việc tạo ra một kênh trao đổi sách thuận tiện, giúp những cuốn sách sau khi được sử dụng vẫn có thể tiếp tục đến với người học khác.

### Bối cảnh và ý tưởng

Sách học tập, giáo trình và tài liệu tham khảo là những sản phẩm có nhu cầu sử dụng thường xuyên đối với sinh viên. Tuy nhiên, sau mỗi học kỳ, nhiều cuốn sách vẫn còn giá trị nhưng không còn được chủ sở hữu sử dụng. Trong khi đó, những sinh viên khác lại có nhu cầu tìm mua các tài liệu này với mức giá phù hợp. Xuất phát từ thực tế đó, nhóm lựa chọn xây dựng BOOKBACK với ý tưởng kết nối người có nhu cầu bán lại sách và người muốn tìm mua sách cũ.

### Mục tiêu

- Hỗ trợ người dùng tìm kiếm và lựa chọn sách cũ theo nhu cầu.
- Cung cấp thông tin sản phẩm rõ ràng, bao gồm hình ảnh, giá bán và tình trạng sách.
- Hỗ trợ sinh viên tiết kiệm chi phí thông qua việc mua và tái sử dụng sách.
- Tạo không gian trao đổi sách thuận tiện, góp phần hạn chế lãng phí tài liệu học tập.

### Đối tượng sử dụng

- **Người mua:** Sinh viên có nhu cầu tìm kiếm giáo trình, sách chuyên ngành và tài liệu tham khảo với mức giá phù hợp.
- **Người bán:** Sinh viên hoặc người dùng có sách đã qua sử dụng và muốn bán lại cho những người có nhu cầu.

### Giá trị mang lại

- **Tiết kiệm:** Giúp người mua tiếp cận sách cũ với mức giá phù hợp hơn.
- **Thuận tiện:** Hỗ trợ tìm kiếm, lọc và tham khảo thông tin sách trên cùng một nền tảng.
- **Tái sử dụng:** Kéo dài giá trị sử dụng của sách, góp phần hình thành vòng tuần hoàn tri thức.

---

## 2. Thành viên nhóm

| STT | Họ và tên | Mã sinh viên | Vai trò | Công việc phụ trách |
|:---:|---|:---:|---|---|
| 1 | Quách Phương Thảo | 27A4043350 | Nhóm trưởng | Phân tích giao diện, xây dựng trang chủ, CSS dùng chung, chế độ sáng/tối, đăng nhập, đăng ký, nút quay về đầu trang, README và nội dung sử dụng AI |
| 2 | Nguyễn Tấn Sang | 27A4043343 | Thành viên | Xây dựng trang danh mục sách và trang chi tiết sách |
| 3 | Đặng Xuân Quang | 27A4043341 | Thành viên | Xây dựng trang giới thiệu, công cụ tính giá, chatbot; xử lý dữ liệu JSON/AJAX, tìm kiếm, lọc và sắp xếp sách |
| 4 | Đặng Duy Quang | 27A4043340 | Thành viên | Xây dựng popup, trang khuyến mãi, giỏ hàng, thanh toán, liên hệ và thu mua; kiểm tra dữ liệu biểu mẫu và tham gia kiểm thử |

---

## 3. Chức năng và các trang của website

### 3.1. Danh sách các trang

| Trang | File | Mô tả |
|---|---|---|
| Trang chủ | `index.html` | Hiển thị banner, sách nổi bật, sách bán chạy, chính sách và quyền lợi, đánh giá khách hàng và tin tức nổi bật |
| Trang giới thiệu | `pages/about.html` | Giới thiệu câu chuyện BOOKBACK, giá trị mang lại và những cam kết của website |
| Danh mục sách | `pages/books.html` | Hiển thị sách theo danh mục, hỗ trợ tìm kiếm, lọc theo khoảng giá, độ mới và sắp xếp |
| Chi tiết sách | `pages/book-detail.html` | Hiển thị hình ảnh, tên sách, giá bán, tình trạng và các thông tin liên quan |
| Công cụ tính giá | `pages/calculator.html` | Hỗ trợ người dùng tham khảo giá bán sách cũ thông qua công cụ tính giá |
| Liên hệ | `pages/contact.html` | Cung cấp thông tin liên hệ và hỗ trợ người dùng có nhu cầu bán, thu mua sách |
| Khuyến mãi | `pages/promotion.html` | Hiển thị các chương trình và thông tin ưu đãi của BOOKBACK |
| Đăng nhập | `pages/login.html` | Cung cấp biểu mẫu đăng nhập tài khoản |
| Đăng ký | `pages/register.html` | Cung cấp biểu mẫu tạo tài khoản mới |
| Tài khoản | `pages/account.html` | Hiển thị thông tin và các nội dung quản lý tài khoản người dùng |
| Giỏ hàng | `pages/cart.html` | Hiển thị danh sách sách đã thêm vào giỏ hàng và thông tin sản phẩm |
| Thanh toán | `pages/checkout.html` | Hiển thị thông tin đơn hàng và biểu mẫu phục vụ quá trình đặt hàng |
| Chính sách | `pages/Chinh-sach/` | Bao gồm chính sách bảo mật dữ liệu, bảo mật thanh toán, đổi trả và giao hàng |
| Hướng dẫn và điều khoản | `pages/Huong-dan/` | Bao gồm hướng dẫn mua hàng, hướng dẫn thanh toán và điều khoản dịch vụ |
| Tin tức | `pages/Tin-Tuc/` | Hiển thị các bài viết về sách cũ, lối sống xanh và văn hóa đọc |
| Trợ lý BOOKBACK | `pages/chatbot.html` | Cung cấp giao diện trợ lý trực tuyến nhằm hỗ trợ người dùng tìm hiểu thông tin |

### 3.2. Tính năng nổi bật

- **Tìm kiếm và lọc sách:** Tìm kiếm theo tên sách, lọc theo khoảng giá và độ mới, hỗ trợ lựa chọn danh mục.
- **Sắp xếp sản phẩm:** Cho phép sắp xếp danh sách sách theo giá.
- **Xem chi tiết sản phẩm:** Hiển thị thông tin, hình ảnh, giá bán và tình trạng của từng cuốn sách.
- **Giỏ hàng:** Hỗ trợ thêm sách, thay đổi số lượng và tính tổng tiền sản phẩm.
- **Đặt hàng:** Cung cấp biểu mẫu nhập thông tin nhận hàng, hiển thị thông tin đơn hàng và hỗ trợ lựa chọn phương thức thanh toán.
- **Công cụ tính giá:** Hỗ trợ tham khảo giá bán sách cũ.
- **Quản lý tài khoản:** Hỗ trợ đăng nhập, đăng ký và cập nhật thông tin người dùng.
- **Tiện ích hỗ trợ:** Banner, popup, chương trình khuyến mãi, voucher và chatbot.
- **Giao diện:** Thiết kế thống nhất, hỗ trợ nhiều kích thước màn hình và chế độ sáng/tối.

---

## 4. Công nghệ sử dụng

| Nhóm | Công nghệ | Mục đích sử dụng |
|---|---|---|
| Giao diện | HTML5 | Xây dựng cấu trúc và nội dung các trang website |
| Thiết kế | CSS3 | Định dạng bố cục, màu sắc, font chữ, hiệu ứng và giao diện responsive |
| Thư viện giao diện | Bootstrap 4.6.2 | Hỗ trợ bố cục dạng lưới và chia cột trên các kích thước màn hình |
| Xử lý chức năng | JavaScript | Xử lý tương tác, tìm kiếm, lọc, sắp xếp, biểu mẫu và các chức năng của website |
| Dữ liệu | JSON, AJAX | Lưu trữ và tải dữ liệu sách để hiển thị trên giao diện |
| Lưu trữ phía trình duyệt | LocalStorage | Lưu trữ một số dữ liệu như thông tin tài khoản và giỏ hàng |
| Quản lý mã nguồn | Git, GitHub | Theo dõi lịch sử chỉnh sửa và phối hợp phát triển dự án |

---

## 5. Cấu trúc thư mục

```text
BOOKBACK/
├── index.html
├── pages/
│   ├── about.html
│   ├── account.html
│   ├── book-detail.html
│   ├── books.html
│   ├── calculator.html
│   ├── cart.html
│   ├── chatbot.html
│   ├── checkout.html
│   ├── contact.html
│   ├── login.html
│   ├── pop-up1.html
│   ├── promotion.html
│   ├── register.html
│   ├── Chinh-sach/
│   ├── Huong-dan/
│   └── Tin-Tuc/
├── assets/
│   ├── css/
│   ├── js/
│   ├── data/
│   │   └── books.json
│   └── images/
├── docs/
│   └── AI_USAGE.md
└── README.md
```

---

## 6. Cách chạy website

### Cách 1 – Mở trực tiếp

Tải mã nguồn dự án về máy, giải nén thư mục và mở file `index.html` bằng trình duyệt.

### Cách 2 – Sử dụng Live Server (khuyến nghị)

**Bước 1:** Clone repository về máy:

```bash
git clone https://github.com/27a4043350-star/website-BOOKBACK.git
```

**Bước 2:** Mở thư mục `website-BOOKBACK` bằng Visual Studio Code.

**Bước 3:** Cài đặt tiện ích Live Server nếu chưa có.

**Bước 4:** Nhấn chuột phải vào file `index.html`, chọn **Open with Live Server** để khởi chạy website.

**Lưu ý:** Nên sử dụng Live Server để hỗ trợ các chức năng tải dữ liệu từ file JSON thông qua AJAX, tránh một số hạn chế khi mở file HTML trực tiếp.

---

## 7. Quy trình làm việc nhóm

- Phân chia công việc theo từng trang và chức năng dựa trên thế mạnh của các thành viên.
- Thống nhất định hướng thiết kế, cấu trúc giao diện và cách tổ chức mã nguồn trong quá trình xây dựng.
- Sử dụng Git và GitHub để quản lý mã nguồn, theo dõi lịch sử cập nhật và minh chứng quá trình thực hiện của từng thành viên.
- Tích hợp các phần việc sau khi hoàn thành, tiến hành kiểm tra giao diện và chức năng trên website.
- Thực hiện kiểm thử, ghi nhận lỗi và điều chỉnh nhằm hoàn thiện sản phẩm.

---

## 8. Sử dụng AI trong dự án

Trong quá trình thực hiện BOOKBACK, nhóm sử dụng một số công cụ AI để hỗ trợ định hướng thiết kế, xây dựng giao diện, giải thích mã nguồn và xử lý lỗi lập trình.

Các công cụ được sử dụng gồm:

- **Grok:** Hỗ trợ định hướng thiết kế và xây dựng cấu trúc dự án, các trang HTML.
- **ChatGPT:** Hỗ trợ giải thích câu lệnh, chỉnh sửa mã nguồn và xử lý một số lỗi trong quá trình lập trình.
- **GitHub Copilot:** Hỗ trợ phát hiện, giải thích và điều chỉnh lỗi trong mã nguồn trên Visual Studio Code.
- **Gemini:** Hỗ trợ giải thích code và tìm hiểu cách xử lý một số chức năng như đồng bộ dữ liệu giỏ hàng và trạng thái đăng nhập.

Các gợi ý từ AI được thành viên kiểm tra, điều chỉnh và vận dụng phù hợp với yêu cầu thực tế của dự án. Chi tiết về việc sử dụng AI của từng thành viên được trình bày trong file [`docs/AI_USAGE.md`](docs/AI_USAGE.md).

---

## 9. Thông tin học phần

- **Tên dự án:** BOOKBACK – Website mua bán sách cũ dành cho sinh viên
- **Môn học:** Thiết kế Web
- **Mã lớp học phần:** 261IS19A02
- **Nhóm:** 07
- **Giảng viên:** TS. Ngô Văn Bình
- **Trường:** Học viện Ngân hàng
- **Năm học:** 2026–2027

© 2026 BOOKBACK – Nhóm Thảo, Sang, Duy Quang và Xuân Quang.