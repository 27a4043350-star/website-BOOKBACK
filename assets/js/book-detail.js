// LẤY MÃ SÁCH TỪ ĐƯỜNG DẪN

const urlParams = new URLSearchParams(window.location.search);

const bookId = urlParams.get("id");


// TÌM CUỐN SÁCH CÓ ID TƯƠNG ỨNG

const selectedBook = bookData.find(function(book) {

    return book.id === bookId;

});


// LẤY KHU VỰC HTML

const detailContent = document.getElementById("book-detail-content");

const relatedBooks = document.getElementById("related-books");


// ĐỊNH DẠNG GIÁ TIỀN

function formatPrice(price) {

    return price.toLocaleString("vi-VN") + "đ";

}


// KIỂM TRA SÁCH CÓ TỒN TẠI KHÔNG

if (selectedBook) {


    // HIỂN THỊ CHI TIẾT SÁCH

    detailContent.innerHTML = `

        <div class="row">

            <!-- ẢNH BÌA SÁCH -->

            <div class="col-md-5 mb-4">

                ${selectedBook.image
                    ? `<img src="${selectedBook.image}" alt="${selectedBook.name}" class="img-fluid">`
                    : `<div class="book-cover-placeholder" role="img" aria-label="Chưa có ảnh bìa">BOOKBACK</div>`}

            </div>


            <!-- THÔNG TIN SÁCH -->

            <div class="col-md-7 book-detail-info">

                <h2>${selectedBook.title}</h2>

                <p>
                    <b>Khoa:</b>
                    ${selectedBook.group}
                </p>

                <p>
                    <b>Tác giả:</b>
                    ${selectedBook.author}
                </p>

                <p>
                    <b>Tình trạng:</b>
                    ${selectedBook.status}
                </p>

                <p>
                    <b>Giá bán:</b>
                    ${formatPrice(selectedBook.price)}
                </p>

                <p>
                    <b>Giá niêm yết cũ:</b>
                    <del>${formatPrice(selectedBook.oldPrice)}</del>
                </p>

                <p>
                    <b>Độ mới:</b>
                    ${selectedBook.condition}%
                </p>

                <h4>Mô tả sách</h4>

                <p>
                    ${selectedBook.description}
                </p>

                <div class="quantity-selector">
                    <span class="quantity-label">Số lượng</span>
                    <div class="quantity-stepper">
                        <button type="button" id="quantity-decrease" aria-label="Giảm số lượng">−</button>
                        <input
                            type="number"
                            id="quantity"
                            value="1"
                            min="1"
                            max="99"
                            inputmode="numeric"
                            aria-label="Số lượng sách"
                        >
                        <button type="button" id="quantity-increase" aria-label="Tăng số lượng">+</button>
                    </div>
                </div>

                <div class="book-detail-actions">
                    <button
                        type="button"
                        class="btn btn-outline-success"
                        id="add-to-cart">

                        Thêm vào giỏ hàng

                    </button>

                    <button
                        type="button"
                        class="btn btn-success"
                        id="buy-now">

                        Mua ngay

                    </button>
                </div>

                <hr>

                <p>
                    <b>Lượt xem:</b>
                    ${selectedBook.views}
                </p>

                <p>
                    <b>Lượt mua:</b>
                    ${selectedBook.purchases}
                </p>

                <p id="cart-message" role="status"></p>

            </div>

        </div>

    `;
    
// HIỂN THỊ SẢN PHẨM LIÊN QUAN

const related = bookData.filter(function(book) {
    return book.group === selectedBook.group &&
           book.id !== selectedBook.id;
});

relatedBooks.innerHTML = `
    <div class="related-carousel">

        <button class="related-arrow related-prev"
                type="button"
                aria-label="Sách trước">
            &#10094;
        </button>

        <div class="related-track" id="related-track"></div>

        <button class="related-arrow related-next"
                type="button"
                aria-label="Sách tiếp theo">
            &#10095;
        </button>

    </div>
`;

const relatedTrack = document.getElementById("related-track");

related.forEach(function(book) {

    relatedTrack.innerHTML += `

        <div class="related-item">

            <!-- Khung chứa toàn bộ thẻ sách -->
            <div class="book-card">

                <!-- Khung ảnh sách -->
                <a href="book-detail.html?id=${book.id}"
                   class="related-image-wrapper">

                    ${book.image
                        ? `<img src="${book.image}" alt="${book.title}">`
                        : `<span class="book-cover-placeholder" role="img" aria-label="Chưa có ảnh bìa">BOOKBACK</span>`}

                </a>

                <!-- Phần nội dung sách -->
                <div class="related-book-content">

                    <!-- Tên sách -->
                    <h3>${book.title}</h3>

                    <!-- Giá sách -->
                    <div class="book-price">

                        <span class="old-price">
                            ${formatPrice(book.oldPrice)}
                        </span>

                        <span class="new-price">
                            ${formatPrice(book.price)}
                        </span>

                    </div>

                    <!-- Nút xem chi tiết -->
                    <a href="book-detail.html?id=${book.id}"
                       class="btn btn-primary">

                        Xem chi tiết

                    </a>

                </div>

            </div>

        </div>

    `;

});

// NÚT CUỘN TRÁI VÀ PHẢI

const prevButton = relatedBooks.querySelector(".related-prev");
const nextButton = relatedBooks.querySelector(".related-next");

nextButton.addEventListener("click", function() {
    relatedTrack.scrollBy({
        left: relatedTrack.clientWidth,
        behavior: "smooth"
    });
});

prevButton.addEventListener("click", function() {
    relatedTrack.scrollBy({
        left: -relatedTrack.clientWidth,
        behavior: "smooth"
    });
});



} else {

    detailContent.innerHTML = `
        <h2>Không tìm thấy sách!</h2>
        <p>Vui lòng quay lại danh mục để chọn sách.</p>
    `;

}


// CHỨC NĂNG THÊM VÀO GIỎ HÀNG
function addToCart(goToCart) {
    const quantityInput = document.getElementById("quantity");
    const cartMessage = document.getElementById("cart-message");

    if (!quantityInput) {
        return;
    }

    const quantity = Number(quantityInput.value);

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
        cartMessage.textContent = "Vui lòng nhập số lượng từ 1 đến 99!";
        return;
    }

    if (!window.BookbackCart) {
        cartMessage.textContent = "Không thể mở giỏ hàng. Vui lòng tải lại trang.";
        return;
    }

    try {
        const items = window.BookbackCart.addItem({
            id: selectedBook.id,
            title: selectedBook.title,
            name: selectedBook.title,
            description: selectedBook.description,
            thumb: selectedBook.name || selectedBook.id,
            image: selectedBook.image,
            price: selectedBook.price,
            quantity,
            stock: 99
        });

        window.BookbackCart.updateCount(items);
        cartMessage.textContent = "Đã thêm sách vào giỏ hàng!";

        if (goToCart) {
            window.location.href = "cart.html";
        }
    } catch (error) {
        cartMessage.textContent = error?.message || "Không thể thêm sách vào giỏ hàng.";
    }
}

const addToCartButton = document.getElementById("add-to-cart");
const buyNowButton = document.getElementById("buy-now");

addToCartButton?.addEventListener("click", function() {
    addToCart(false);
});

buyNowButton?.addEventListener("click", function() {
    addToCart(true);
});


const quantityInput = document.getElementById("quantity");
const decreaseButton = document.getElementById("quantity-decrease");
const increaseButton = document.getElementById("quantity-increase");

function clampQuantity() {
    if (!quantityInput) return;
    let quantity = Number(quantityInput.value);
    if (!Number.isFinite(quantity)) quantity = 1;
    quantity = Math.min(99, Math.max(1, Math.trunc(quantity)));
    quantityInput.value = String(quantity);
}

clampQuantity();

decreaseButton?.addEventListener("click", () => {
    if (!quantityInput) return;
    quantityInput.value = String(Math.max(1, (Number(quantityInput.value) || 1) - 1));
});

increaseButton?.addEventListener("click", () => {
    if (!quantityInput) return;
    quantityInput.value = String(Math.min(99, (Number(quantityInput.value) || 1) + 1));
});

quantityInput?.addEventListener("change", clampQuantity);
quantityInput?.addEventListener("blur", clampQuantity);
